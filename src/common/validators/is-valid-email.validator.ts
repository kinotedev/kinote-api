import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { promisify } from 'util';
import * as dns from 'dns';

// Promisify DNS functions
const resolveMx = promisify(dns.resolveMx);

@ValidatorConstraint({ async: true })
export class IsValidEmailConstraint implements ValidatorConstraintInterface {
  // List of disposable/temporary email providers
  private disposableProviders = [
    'tempmail.com',
    '10minutemail.com',
    'guerrillamail.com',
    'mailinator.com',
    'throwaway.email',
    'temp-mail.org',
    'fakeinbox.com',
    'yopmail.com',
    'maildrop.cc',
    'sharklasers.com',
  ];

  async validate(email: string, args: ValidationArguments) {
    if (!email || typeof email !== 'string') {
      return false;
    }

    // Normalize email
    email = email.toLowerCase().trim();

    // RFC 5322 Email Regex (comprehensive)
    const emailRegex =
      /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

    if (!emailRegex.test(email)) {
      return false;
    }

    // Extract domain
    const domain = email.split('@')[1];

    // Check minimum domain length
    if (!domain || domain.length < 3) {
      return false;
    }

    // Must have at least one dot in domain
    if (!domain.includes('.')) {
      return false;
    }

    // Check TLD (Top Level Domain) is valid (at least 2 characters)
    const tld = domain.split('.').pop();
    if (!tld || tld.length < 2) {
      return false;
    }

    // Block disposable email providers
    if (
      this.disposableProviders.some((provider) => domain.includes(provider))
    ) {
      return false;
    }

    // Block common invalid patterns
    const invalidPatterns = [
      /\.\./, // Double dots
      /^\.|\.$|@\./, // Starts or ends with dot, or dot after @
      /@-|-@/, // Dash adjacent to @
    ];

    if (invalidPatterns.some((pattern) => pattern.test(email))) {
      return false;
    }

    // DNS Validation - Check MX records (like Laravel email:dns)
    try {
      const mxRecords = await resolveMx(domain);

      // Domain must have at least one MX record
      if (!mxRecords || mxRecords.length === 0) {
        return false;
      }

      return true;
    } catch (error) {
      // DNS lookup failed - domain doesn't exist or has no MX records
      console.warn(
        `DNS validation failed for domain ${domain}:`,
        error.message,
      );
      return false;
    }
  }

  defaultMessage(args: ValidationArguments) {
    const email = args.value;

    if (!email) {
      return 'Email is required';
    }

    const domain = email?.split('@')[1];

    if (
      this.disposableProviders.some((provider) => domain?.includes(provider))
    ) {
      return 'Disposable email addresses are not allowed';
    }

    if (domain) {
      // Check if it looks like a DNS issue
      return 'Email domain is invalid or does not exist';
    }

    return 'Please provide a valid email address';
  }
}

export function IsValidEmail(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidEmailConstraint,
    });
  };
}
