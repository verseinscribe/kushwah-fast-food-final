const BROWSER_ID_KEY = 'kushwah_fast_food_browser_id';
const LAST_ORDER_ID_KEY = 'kushwah_fast_food_last_order_id';
const CUSTOMER_PROFILE_KEY = 'kushwah_fast_food_customer_profile';

export interface CustomerProfile {
  name: string;
  phone: string;
}

/**
 * Generate a unique ID.
 *
 * Uses crypto.randomUUID() when available.
 * Falls back to a compatible ID when randomUUID()
 * is not supported.
 */
const generateId = (): string => {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }

  return [
    'browser',
    Date.now().toString(36),
    Math.random().toString(36).substring(2, 15),
    Math.random().toString(36).substring(2, 15),
  ].join('-');
};

/**
 * Get the unique browser ID.
 */
export const getBrowserId = (): string => {
  if (typeof window === 'undefined') {
    return '';
  }

  try {
    let browserId = localStorage.getItem(BROWSER_ID_KEY);

    if (!browserId) {
      browserId = generateId();
      localStorage.setItem(BROWSER_ID_KEY, browserId);
    }

    return browserId;
  } catch (error) {
    console.error(
      'BrowserService: Could not access localStorage:',
      error
    );

    return generateId();
  }
};

/**
 * Check if this browser already has a browser ID.
 */
export const hasBrowserId = (): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    return !!localStorage.getItem(BROWSER_ID_KEY);
  } catch {
    return false;
  }
};

/**
 * Save the last created order ID.
 */
export const saveLastOrderId = (orderId: string): void => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(
      LAST_ORDER_ID_KEY,
      orderId
    );
  } catch (error) {
    console.error(
      'BrowserService: Could not save last order ID:',
      error
    );
  }
};

/**
 * Get the last created order ID.
 */
export const getLastOrderId = (): string | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return localStorage.getItem(
      LAST_ORDER_ID_KEY
    );
  } catch (error) {
    console.error(
      'BrowserService: Could not get last order ID:',
      error
    );

    return null;
  }
};

/**
 * Save customer profile locally.
 *
 * This is NOT authentication.
 * It only remembers the name and phone number
 * on this browser for faster checkout.
 */
export const saveCustomerProfile = (
  profile: CustomerProfile
): void => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(
      CUSTOMER_PROFILE_KEY,
      JSON.stringify({
        name: profile.name.trim(),
        phone: profile.phone.trim(),
      })
    );
  } catch (error) {
    console.error(
      'BrowserService: Could not save customer profile:',
      error
    );
  }
};

/**
 * Get saved customer profile.
 */
export const getCustomerProfile =
  (): CustomerProfile | null => {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const saved = localStorage.getItem(
        CUSTOMER_PROFILE_KEY
      );

      if (!saved) {
        return null;
      }

      const profile = JSON.parse(saved);

      if (
        !profile ||
        typeof profile !== 'object'
      ) {
        return null;
      }

      return {
        name:
          typeof profile.name === 'string'
            ? profile.name
            : '',

        phone:
          typeof profile.phone === 'string'
            ? profile.phone
            : '',
      };
    } catch (error) {
      console.error(
        'BrowserService: Could not read customer profile:',
        error
      );

      return null;
    }
  };

/**
 * Clear customer profile.
 */
export const clearCustomerProfile = (): void => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.removeItem(
      CUSTOMER_PROFILE_KEY
    );
  } catch (error) {
    console.error(
      'BrowserService: Could not clear customer profile:',
      error
    );
  }
};

/**
 * Clear browser ID.
 *
 * Warning:
 * Clearing the browser ID means orders associated
 * with the old browser ID may no longer be accessible
 * through the browser-based order system.
 */
export const clearBrowserId = (): void => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.removeItem(
      BROWSER_ID_KEY
    );
  } catch (error) {
    console.error(
      'BrowserService: Could not clear browser ID:',
      error
    );
  }
};

/**
 * Clear the saved last order ID.
 */
export const clearLastOrderId = (): void => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.removeItem(
      LAST_ORDER_ID_KEY
    );
  } catch (error) {
    console.error(
      'BrowserService: Could not clear last order ID:',
      error
    );
  }
};