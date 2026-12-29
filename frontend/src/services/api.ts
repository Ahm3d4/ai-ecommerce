// src/services/api.ts
import { API_BASE_URL } from '../config';

// Define what a Product looks like on the frontend (matching your C# Model!)
export interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    stockQuantity: number;
    category: string;
    subcategory?: string | null;
    imageUrl: string;
    createdAt: string;
}

export interface ProductReview {
    id: number;
    rating: number;
    comment: string;
    createdAt: string;
    userName: string;
}

export const fetchProducts = async (): Promise<Product[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Failed to fetch products:", error);
        throw error;
    }
};

export const fetchProductReviews = async (productId: number): Promise<ProductReview[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/products/${productId}/reviews`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`Failed to fetch reviews for product ${productId}:`, error);
        return [];
    }
};