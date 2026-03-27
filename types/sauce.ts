/**
 * Domain types for the SauceDemo E2E suite.
 */

export interface SauceCredentials {
  readonly username: string;
  readonly password: string;
}

export interface CheckoutFormData {
  readonly firstName: string;
  readonly lastName: string;
  readonly postalCode: string;
}
