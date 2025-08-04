'use server';
/**
 * @fileOverview A Genkit flow for fetching cryptocurrency prices.
 *
 * This file defines a flow that can be used to retrieve real-time or cached
 * cryptocurrency prices. It is designed to be easily adaptable to a real-time
 * data provider (like CoinGecko, CoinMarketCap, etc.) by replacing the
 * mock data implementation.
 *
 * - fetchCryptoPrices - An exported function to call the flow.
 * - CryptoPrice - The type definition for a single cryptocurrency asset.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// Defines the structure for a single cryptocurrency asset.
const CryptoPriceSchema = z.object({
  name: z.string().describe('The full name of the cryptocurrency (e.g., Bitcoin).'),
  symbol: z.string().describe('The ticker symbol for the cryptocurrency (e.g., BTC).'),
  price: z.number().describe('The current price in USD.'),
  change: z.number().describe('The percentage change in the last 24 hours.'),
  icon: z.string().url().describe('A URL to an icon for the cryptocurrency.'),
});

// The output schema is an array of crypto prices.
const CryptoPricesOutputSchema = z.array(CryptoPriceSchema);

// Export the inferred TypeScript type for use in our frontend components.
export type CryptoPrice = z.infer<typeof CryptoPriceSchema>;

/**
 * Fetches cryptocurrency prices.
 *
 * This function currently returns mock data. To connect to a real API,
 * replace the contents of this function with a call to a service that fetches
 * data from a provider like CoinGecko or CoinMarketCap.
 *
 * @returns {Promise<CryptoPrice[]>} A promise that resolves to an array of cryptocurrency prices.
 */
export async function fetchCryptoPrices(): Promise<CryptoPrice[]> {
    // To connect to a real API, you would replace this mock data.
    // For example:
    // const response = await fetch('https://api.coingecko.com/api/v3/simple/price?...');
    // const data = await response.json();
    // return formatDataToCryptoPriceSchema(data);
    return cryptoPricesFlow();
}

const cryptoPricesFlow = ai.defineFlow(
  {
    name: 'cryptoPricesFlow',
    inputSchema: z.void(),
    outputSchema: CryptoPricesOutputSchema,
  },
  async () => {
    // MOCK DATA: Replace this with a real API call in a production environment.
    console.log("Crypto Prices Flow is using mock data.");
    return [
        { name: 'Bitcoin', symbol: 'BTC', price: 65000.12, change: -1.89, icon: 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25669/128/color/btc.png' },
        { name: 'Ethereum', symbol: 'ETH', price: 3651.81, change: -3.34, icon: 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25669/128/color/eth.png' },
        { name: 'BNB', symbol: 'BNB', price: 772.42, change: 2.21, icon: 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25669/128/color/bnb.png' },
        { name: 'Solana', symbol: 'SOL', price: 169.39, change: 4.08, icon: 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25669/128/color/sol.png' },
        { name: 'XRP', symbol: 'XRP', price: 0.52, change: -1.81, icon: 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25669/128/color/xrp.png' },
    ];
  }
);
