/** Converts a displayed WooCommerce price such as "1,200.00€" into a number. 
 * @param priceText Price text from the page. */
export function parsePrice(priceText: string) {
  // Remove currency symbols and commas so only numbers and decimals remain
  const cleanText = priceText.replace(/[^\d.-]/g, '');
  const priceNumber = Number(cleanText);

  if (isNaN(priceNumber)) {
    throw new Error(`Could not convert price to a number: ${priceText}`);
  }

  return priceNumber;
}

/** Checks whether a list is ordered from lowest to highest. 
 * @param values Prices in their displayed order. */
export function isAscending(values: number[]) {
  for (let i = 1; i < values.length; i++) {
    const previous = values[i - 1];
    const current = values[i];

    if (previous !== undefined && current !== undefined && previous > current) {
      return false;
    }
  }
  return true;
}

/** Checks whether a list is ordered from highest to lowest. 
 * @param values Prices in their displayed order. */
export function isDescending(values: number[]) {
  for (let i = 1; i < values.length; i++) {
    const previous = values[i - 1];
    const current = values[i];

    if (previous !== undefined && current !== undefined && previous < current) {
      return false;
    }
  }
  return true;
}

/** Creates a unique email address for a negative or registration test. 
 * @param prefix Prefix used in the local part. */
export function randomEmail(prefix = 'qa') {
  const timestamp = Date.now();
  const randomNumber = Math.floor(Math.random() * 10000);
  return `${prefix}.${timestamp}.${randomNumber}@example.com`;
}

/** Creates a string that should not match a product name. */
export function noMatchSearchTerm() {
  return `NoMatchingProduct${Date.now()}`;
}

/** Provides a small delay-free input string for invalid numeric field scenarios. */
export function invalidQuantityText() {
  return 'not-a-number';
}
