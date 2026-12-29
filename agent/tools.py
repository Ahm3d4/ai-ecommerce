"""
E-Commerce Agent Tools Module
=============================
This module defines the suite of tools that the AI Shopping Assistant uses to interact
with the store's backend API, catalog, store policies, customer wallets, and human support.

Modern e-commerce platforms (like Amazon Rufus, Shopify Sidekick, and Klarna AI) use
tool/function calling rather than hardcoded string parsing. The LLM decides dynamically
which tools to call based on the customer's conversational intent.
"""

import math
import os
import re
from collections import Counter
from typing import Optional, Any
import httpx
from langchain_core.tools import tool

try:
    from langsmith import traceable
except ImportError:
    def traceable(func=None, **kwargs):
        if func is not None and callable(func):
            return func
        def decorator(fn):
            return fn
        return decorator

# --------------------------------------------------------------------------------------
# Configuration: Backend API Base URL
# --------------------------------------------------------------------------------------
# Read from the environment, defaulting to the local ASP.NET Core API on port 5047.
BACKEND_API_URL = os.getenv("BACKEND_API_URL", "http://localhost:5047/api").rstrip("/")

# Related terms improve natural-language matching when exact query words are
# not present in a product title.
_SEMANTIC_CONCEPTS: dict[str, list[str]] = {
    "flight": ["noise", "canceling", "wireless", "headphones", "audio", "travel", "battery"],
    "airplane": ["noise", "canceling", "wireless", "headphones", "audio", "travel"],
    "noisy": ["noise", "canceling", "isolation", "headphones", "earbuds", "acoustic"],
    "music": ["audio", "headphones", "speaker", "sound", "bass", "earbuds"],
    "gaming": ["rgb", "mechanical", "keyboard", "mouse", "monitor", "headset", "low", "latency"],
    "console": ["playstation", "xbox", "nintendo", "switch", "controller", "gaming", "console"],
    "playstation": ["ps5", "console", "dual sense", "controller", "gaming"],
    "xbox": ["console", "series x", "series s", "controller", "gaming"],
    "nintendo": ["switch", "switch oled", "handheld", "console", "gaming"],
    "handheld": ["steam deck", "rog ally", "switch", "portable", "gaming"],
    "vr": ["virtual reality", "meta quest", "headset", "motion", "gaming"],
    "racing": ["steering wheel", "pedals", "simulator", "racing", "gaming"],
    "streamer": ["capture card", "stream deck", "microphone", "webcam", "lighting", "streaming"],
    "smart": ["smart home", "security camera", "smart light", "smart speaker", "automation"],
    "office": ["ergonomic", "workspace", "desk", "chair", "keyboard", "monitor", "productivity"],
    "work": ["ergonomic", "workspace", "desk", "laptop", "stand", "monitor", "typing"],
    "typing": ["mechanical", "keyboard", "switches", "tactile", "ergonomic", "wrist"],
    "coding": ["mechanical", "keyboard", "monitor", "ergonomic", "workspace", "display"],
    "streaming": ["microphone", "webcam", "camera", "lighting", "audio", "podcast"],
    "fitness": ["smartwatch", "watch", "tracker", "health", "waterproof", "sport", "wearable"],
    "gift": ["popular", "wireless", "smart", "portable", "premium", "accessory"],
}


def _get_http_client(timeout: float = 6.0) -> httpx.Client:
    """Returns a configured HTTP client with reasonable timeout settings."""
    return httpx.Client(timeout=timeout)


def _compute_text_embedding(text: str, expand_concepts: bool = False) -> Counter[str]:
    """Generates a sparse semantic + character n-gram vector representation for RAG similarity."""
    # This is a small local search representation, not an external embedding API.
    tokens = re.findall(r"[a-z0-9]+", (text or "").lower())
    vec: Counter[str] = Counter()
    for tok in tokens:
        vec[f"w:{tok}"] += 2.0
        if len(tok) >= 4:
            vec[f"stem:{tok[:4]}"] += 1.0
        for i in range(len(tok) - 2):
            vec[f"g:{tok[i:i+3]}"] += 0.35
        if expand_concepts and tok in _SEMANTIC_CONCEPTS:
            for related in _SEMANTIC_CONCEPTS[tok]:
                vec[f"w:{related}"] += 1.25
                vec[f"stem:{related[:4]}"] += 0.6
    return vec


def _cosine_similarity(vec_a: Counter[str], vec_b: Counter[str]) -> float:
    """Computes cosine similarity between two sparse embedding vectors."""
    if not vec_a or not vec_b:
        return 0.0
    common = set(vec_a.keys()) & set(vec_b.keys())
    dot = sum(vec_a[k] * vec_b[k] for k in common)
    norm_a = math.sqrt(sum(v * v for v in vec_a.values()))
    norm_b = math.sqrt(sum(v * v for v in vec_b.values()))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return dot / (norm_a * norm_b)


@traceable(name="semantic_search_products", run_type="retriever")
def semantic_search_products(
    keyword: Optional[str] = None,
    category: Optional[str] = None,
    max_price: Optional[float] = None,
    limit: int = 5
) -> list[dict[str, Any]]:
    """Performs hybrid keyword + semantic vector similarity search over the product catalog."""
    # Fetch current data so prices and stock are not taken from stale agent state.
    with _get_http_client() as client:
        all_resp = client.get(f"{BACKEND_API_URL}/products")
        all_resp.raise_for_status()
        catalog: list[dict[str, Any]] = all_resp.json() or []

    if category and category.strip() and category.strip().lower() != "all":
        # Apply category filtering before ranking the remaining products.
        cat_lower = category.strip().lower()
        cat_filtered = [
            p for p in catalog
            if cat_lower in str(p.get("category", "")).lower()
            or cat_lower in str(p.get("subcategory", "")).lower()
        ]
        if cat_filtered:
            catalog = cat_filtered

    if max_price is not None and max_price > 0:
        # A positive budget is treated as an inclusive maximum price.
        catalog = [p for p in catalog if float(p.get("price", 0)) <= max_price]

    if not catalog:
        return []

    if not keyword or not keyword.strip():
        # With no keyword, return the first products after filtering.
        return catalog[:limit]

    query_str = keyword.strip()
    query_lower = query_str.lower()
    query_vec = _compute_text_embedding(query_str, expand_concepts=True)

    scored: list[tuple[float, dict[str, Any]]] = []
    for prod in catalog:
        doc_text = " ".join([
            str(prod.get("name", "")),
            str(prod.get("category", "")),
            str(prod.get("subcategory", "")),
            str(prod.get("description", "")),
        ])
        doc_vec = _compute_text_embedding(doc_text, expand_concepts=False)
        sim = _cosine_similarity(query_vec, doc_vec)

        # Exact phrase matches receive a boost over weaker semantic matches.
        name_lower = str(prod.get("name", "")).lower()
        desc_lower = str(prod.get("description", "")).lower()
        if query_lower in name_lower:
            sim += 0.5
        elif query_lower in desc_lower:
            sim += 0.25

        if sim > 0.05:
            scored.append((sim, prod))

    scored.sort(key=lambda item: item[0], reverse=True)
    return [item[1] for item in scored[:limit]]


# ======================================================================================
# Tool 1: Catalog Search (Hybrid Keyword + Semantic Vector RAG)
# ======================================================================================
@tool
def search_catalog(
    keyword: Optional[str] = None,
    category: Optional[str] = None,
    max_price: Optional[float] = None
) -> str:
    """Search the store's product catalog by keyword, natural-language use case, category, or budget.
    
    Uses hybrid keyword + semantic vector similarity (RAG) across product names, descriptions,
    and categories so natural queries (e.g., 'something for a noisy flight', 'ergonomic coding setup')
    discover relevant items even without exact title matches.
    
    Args:
        keyword: Search query or natural-language description (e.g. 'headphones', 'noisy airplane').
        category: Filter by specific category (e.g. 'Electronics', 'Audio', 'Workspace').
        max_price: Maximum price filter in USD.
    """
    try:
        # Gemini receives readable text; tools_node separately creates the
        # structured product cards rendered by React.
        top_products = semantic_search_products(
            keyword=keyword,
            category=category,
            max_price=max_price,
            limit=5
        )

        if not top_products:
            if max_price is not None and max_price > 0:
                return f"No products found matching '{keyword or 'any'}' within the budget of ${max_price:.2f}."
            return f"No products found matching keyword='{keyword}' and category='{category}'."

        lines = []
        for p in top_products:
            stock = int(p.get("stockQuantity", 0))
            stock_str = f"{stock} in stock" if stock > 0 else "Out of stock"
            desc = str(p.get("description", "")).strip()
            short_desc = (desc[:90] + "...") if len(desc) > 93 else desc
            lines.append(
                f"- [ID: {p['id']}] {p['name']} | Price: ${float(p['price']):.2f} | "
                f"Category: {p.get('category', 'General')} | {stock_str} | {short_desc}"
            )

        return (
            f"Found {len(top_products)} item(s) via semantic catalog search:\n" + "\n".join(lines) +
            "\n\n(Structured product cards are rendered for the customer to view and add to cart.)"
        )
    except Exception as err:
        return f"Error searching product catalog: {err}"


# ======================================================================================
# Tool 2: Product Details
# ======================================================================================
@tool
def get_product_details(product_id: int) -> str:
    """Retrieve detailed specifications, pricing, and stock for a single product by its ID.
    
    Use this tool when a customer asks detailed questions about a specific item
    (e.g., specifications, exact stock, description, or subcategory).
    
    Args:
        product_id: The numeric product ID.
    """
    try:
        with _get_http_client() as client:
            response = client.get(f"{BACKEND_API_URL}/products/{product_id}")
            if response.status_code == 404:
                return f"Product with ID #{product_id} was not found."
            response.raise_for_status()
            product = response.json()

        stock = int(product.get("stockQuantity", 0))
        availability = f"{stock} available" if stock > 0 else "Currently out of stock"

        return (
            f"Product: {product.get('name')} (ID: {product.get('id')})\n"
            f"Price: ${float(product.get('price', 0)):.2f}\n"
            f"Category: {product.get('category')} / {product.get('subcategory', 'General')}\n"
            f"Stock Status: {availability}\n"
            f"Description: {product.get('description', 'No description available.')}"
        )
    except Exception as err:
        return f"Error fetching product details: {err}"


# ======================================================================================
# Tool 3: Product Reviews & Rating Summary
# ======================================================================================
@tool
def get_product_reviews(product_id: int) -> str:
    """Fetch customer ratings and reviews for a product by its ID.
    
    Use this tool when a customer asks about quality, review ratings,
    or other buyers' experiences with a product.
    
    Args:
        product_id: The numeric product ID.
    """
    try:
        with _get_http_client() as client:
            # Fetch the name so the response remains useful when there are no reviews.
            p_res = client.get(f"{BACKEND_API_URL}/products/{product_id}")
            product_name = p_res.json().get("name") if p_res.status_code == 200 else f"Product #{product_id}"

            # Load reviews and calculate their summary locally.
            response = client.get(f"{BACKEND_API_URL}/products/{product_id}/reviews")
            if response.status_code == 404:
                return f"No reviews found for {product_name}."
            response.raise_for_status()
            reviews = response.json()

        if not reviews:
            return f"There are no customer reviews for {product_name} yet. Be the first to leave one!"

        total_rating = sum(r.get("rating", 0) for r in reviews)
        avg_rating = total_rating / len(reviews)

        # Highlight top 3 reviews
        review_snippets = []
        for r in reviews[:3]:
            author = r.get("userName") or "Verified Buyer"
            review_snippets.append(f"• {r.get('rating', 5)}/5 by {author}: \"{r.get('comment', '')}\"")

        return (
            f"Reviews Summary for {product_name}:\n"
            f"- Average Rating: {avg_rating:.1f}/5 based on {len(reviews)} review(s).\n"
            f"- Recent Feedback:\n" + "\n".join(review_snippets)
        )
    except Exception as err:
        return f"Error fetching reviews: {err}"


# ======================================================================================
# Tool 4: Product Comparison
# ======================================================================================
@tool
def compare_products(product_ids: list[int]) -> str:
    """Compare 2 to 4 products side-by-side on price, category, stock, and average rating.
    
    Use this tool when the customer asks to compare items (e.g. 'What is the difference
    between product #1 and product #3?' or 'Which one should I buy?').
    
    Args:
        product_ids: A list of 2 to 4 numeric product IDs to compare.
    """
    if len(product_ids) < 2:
        return "Please provide at least 2 product IDs to make a comparison."

    try:
        summaries = []
        with _get_http_client() as client:
            for pid in product_ids[:4]:
                p_res = client.get(f"{BACKEND_API_URL}/products/{pid}")
                if p_res.status_code != 200:
                    continue
                product = p_res.json()

                # Ratings are calculated from the same review data shown to users.
                r_res = client.get(f"{BACKEND_API_URL}/products/{pid}/reviews")
                reviews = r_res.json() if r_res.status_code == 200 else []
                avg_rating = (
                    f"{sum(r.get('rating', 0) for r in reviews) / len(reviews):.1f}/5"
                    if reviews else "No ratings"
                )

                stock = int(product.get("stockQuantity", 0))
                summaries.append(
                    f"### {product.get('name')} (ID: {product.get('id')})\n"
                    f"- Price: ${float(product.get('price', 0)):.2f}\n"
                    f"- Category: {product.get('category')} / {product.get('subcategory', 'General')}\n"
                    f"- Rating: {avg_rating} ({len(reviews)} reviews)\n"
                    f"- Stock: {stock} units available\n"
                    f"- Description: {product.get('description', '')[:120]}..."
                )

        if not summaries:
            return "None of the specified products could be found for comparison."

        return "Product Comparison:\n\n" + "\n\n".join(summaries)
    except Exception as err:
        return f"Error comparing products: {err}"


# ======================================================================================
# Tool 5: Store Policy & FAQ Knowledge Base (Vector Database RAG)
# ======================================================================================
@tool
def get_store_policy(query_or_topic: str) -> str:
    """Retrieve official store policies on returns, refunds, shipping, delivery, payments, warranties,
    price matching, order cancellations, or customer support via vector database RAG search.
    
    Use this tool whenever a customer asks ANY question about store rules, policies, warranties,
    shipping rates/times, return eligibility, DOA replacements, restocking fees, payment options,
    price matching, or support hours.
    
    Args:
        query_or_topic: The customer's question or topic, such as 'Can I return an opened GPU?',
                        'How much is overnight shipping?', 'Do you price match Micro Center?',
                        'What happens if my wallet has insufficient funds?', or 'warranty on motherboards'.
    """
    try:
        from policy_vector_store import get_policy_vector_store
        store = get_policy_vector_store()
        return store.retrieve_formatted_policy(query_or_topic, top_k=2)
    except Exception:
        # Fallback to local structured summary if store initialization encounters an issue
        return (
            "Store Policy Summary:\n"
            "- 30-Day Hassle-Free Returns on eligible components (0% restocking fee if unopened, 10% if opened).\n"
            "- Free Standard Ground Shipping on orders over $75 ($5 flat rate under $75; Express $15, Overnight $25).\n"
            "- 1-Year Comprehensive NextGen Direct Warranty on all hardware + full OEM manufacturer warranty.\n"
            "- Instant checkout & 1% Cashback with in-app Store Wallet; automated financial pre-check guard.\n"
            "- 14-Day Price Protection & Authorized Competitor Price Matching (Best Buy, Micro Center, Newegg, Amazon direct).\n"
            "- Live Human Support available Monday–Friday 9:00 AM – 6:00 PM EST via Support Chat."
        )


# ======================================================================================
# Tool 6: Wallet Balance (Authenticated)
# ======================================================================================
@tool
def check_wallet_balance(user_token: Optional[str] = None) -> str:
    """Check the authenticated customer's current in-app store wallet balance.
    
    Use this tool when the customer asks: 'How much money is in my wallet?',
    'Check my balance', or asks if they have enough funds to buy an item.
    
    Args:
        user_token: The customer's JWT authentication token (passed from context).
    """
    if not user_token:
        # Do not call a protected endpoint without the customer's token.
        return "You must be logged in to view your wallet balance. Please sign in to check your account."

    try:
        with _get_http_client() as client:
            response = client.get(
                f"{BACKEND_API_URL}/wallets/balance",
                headers={"Authorization": f"Bearer {user_token}"}
            )
            if response.status_code == 401:
                return "Your session has expired. Please log in again to view your wallet."
            response.raise_for_status()
            data = response.json()
            balance = data.get("balance", 0)
            return f"Your current wallet balance is ${float(balance):.2f}."
    except Exception as err:
        return f"Unable to check wallet balance: {err}"


# ======================================================================================
# Tool 7: Order History & Tracking (Authenticated)
# ======================================================================================
@tool
def get_order_history(user_token: Optional[str] = None) -> str:
    """Retrieve the customer's recent orders and shipment statuses.
    
    Use this tool when the customer asks about past orders, order status,
    tracking, delivery dates, or previous purchases.
    
    Args:
        user_token: The customer's JWT authentication token (passed from context).
    """
    if not user_token:
        # The backend uses this token to identify the customer's orders.
        return "Please log in to view your order history."

    try:
        with _get_http_client() as client:
            response = client.get(
                f"{BACKEND_API_URL}/checkout/history",
                headers={"Authorization": f"Bearer {user_token}"}
            )
            if response.status_code == 401:
                return "Your session has expired. Please log in again to view your orders."
            response.raise_for_status()
            orders = response.json()

        if not orders:
            return "You haven't placed any orders yet."

        recent_orders = []
        for o in orders[:4]:
            oid = o.get("id")
            status = o.get("status", "Pending")
            total = float(o.get("totalAmount", 0))
            date_str = str(o.get("orderDate", ""))[:10]
            items = o.get("orderItems") or o.get("items") or []
            item_parts = []
            for it in items[:2]:
                qty = it.get("quantity", 1)
                name = it.get("productName") or (it.get("product") or {}).get("name") or "Item"
                item_parts.append(f"{qty}x {name}")
            item_desc = ", ".join(item_parts)
            if len(items) > 2:
                item_desc += f" and {len(items) - 2} more"

            recent_orders.append(f"• Order #NXG-{oid} ({date_str}) | Status: **{status}** | Total: ${total:.2f} ({item_desc})")

        return "Your Recent Orders:\n" + "\n".join(recent_orders)
    except Exception as err:
        return f"Unable to retrieve order history: {err}"


# ======================================================================================
# Tool 8: Add to Cart Action
# ======================================================================================
@tool
def add_to_cart(product_id: int, quantity: int = 1) -> str:
    """Add a verified product to the customer's shopping cart.
    
    Checks inventory first to ensure sufficient stock before requesting
    the frontend to add the item.
    
    Args:
        product_id: The numeric product ID.
        quantity: The quantity to add (defaults to 1).
    """
    if quantity < 1:
        # Normalize invalid model output such as zero or negative quantities.
        quantity = 1

    try:
        with _get_http_client() as client:
            response = client.get(f"{BACKEND_API_URL}/products/{product_id}")
            if response.status_code == 404:
                return f"Product #{product_id} was not found."
            response.raise_for_status()
            product = response.json()

        stock = int(product.get("stockQuantity", 0))
        if stock < quantity:
            return f"Cannot add {quantity} unit(s). Only {stock} units of '{product.get('name')}' are currently available in stock."

        return (
            f"Successfully added {quantity} x {product.get('name')} (${float(product.get('price', 0)):.2f} each) "
            f"to your cart! (Product ID: {product.get('id')})"
        )
    except Exception as err:
        return f"Error adding item to cart: {err}"


# ======================================================================================
# Tool 9: Prepare Checkout & Order Confirmation
# ======================================================================================
@tool
def prepare_checkout(user_token: Optional[str] = None, cart: Optional[list[dict]] = None) -> str:
    """Validate cart items and prepare order total for customer confirmation before purchase.
    
    Does NOT execute payment directly. Instead, calculates total and presents
    the confirmation summary to the customer.
    
    Args:
        user_token: The customer's JWT authentication token.
        cart: The list of cart items currently in the user's cart.
    """
    if not user_token:
        return "Please log in before proceeding to checkout so we can verify your account."

    if not cart:
        # This tool previews checkout; it does not place the order.
        return "Your cart is currently empty. Add some products before checking out!"

    try:
        total = 0.0
        item_summaries = []

        with _get_http_client() as client:
            for item in cart:
                pid = item.get("productId")
                qty = item.get("quantity", 1)
                if not pid:
                    continue

                res = client.get(f"{BACKEND_API_URL}/products/{pid}")
                if res.status_code == 200:
                    prod = res.json()
                    price = float(prod.get("price", 0))
                    stock = int(prod.get("stockQuantity", 0))
                    if stock < qty:
                        # Stop before calculating a total if any item is short.
                        return f"Item '{prod.get('name')}' only has {stock} units left in stock, but you have {qty} in your cart."
                    item_total = price * qty
                    total += item_total
                    item_summaries.append(f"{qty}x {prod.get('name')} (${item_total:.2f})")

        if not item_summaries:
            return "Could not validate any items in your cart."

        summary_list = "\n".join(f"• {item}" for item in item_summaries)
        return (
            f"Order Summary Ready for Confirmation:\n{summary_list}\n"
            f"Total: ${total:.2f}\n\n"
            f"Please click the 'Confirm order' button below to complete your checkout using your wallet balance."
        )
    except Exception as err:
        return f"Error preparing checkout: {err}"


# ======================================================================================
# Tool 10: Human Support Escalation Handoff
# ======================================================================================
@tool
def escalate_to_human_support(user_token: Optional[str] = None, issue_summary: str = "Customer requested assistance") -> str:
    """Transfer the conversation to a live human customer support agent.
    
    Use this tool when the customer asks for a human, expresses dissatisfaction,
    or has an issue that cannot be resolved automatically (e.g., complex disputes,
    returns, or refunds).
    
    Args:
        user_token: The customer's JWT authentication token.
        issue_summary: Brief description of why the customer wants human support.
    """
    # If logged in, notify live support; the frontend handoff still happens if
    # this optional logging request fails.
    if user_token:
        try:
            with _get_http_client() as client:
                client.post(
                    f"{BACKEND_API_URL}/chat/messages",
                    json={"content": f"[AI Assistant Escalation] {issue_summary}"},
                    headers={"Authorization": f"Bearer {user_token}"}
                )
        except Exception:
            pass  # Even if logging fails, still trigger the frontend handoff

    return (
        f"I have connected your request with our human support team regarding: \"{issue_summary}\".\n"
        f"Our support agents will review your conversation history. "
        f"You can also switch to the 'Support Chat' tab anytime to message them directly!"
    )


# ======================================================================================
# Tool 11: Complete Checkout (Executed upon confirmation)
# ======================================================================================
@tool
def complete_checkout(user_token: Optional[str] = None, cart: Optional[list[dict]] = None) -> str:
    """Execute the final purchase transaction using the customer's store wallet balance.
    
    Invoke this tool when the customer confirms checkout (e.g. 'Confirm checkout',
    'Yes, buy now', 'Place order').
    
    Args:
        user_token: The customer's JWT authentication token.
        cart: The list of cart items to purchase.
    """
    if not user_token:
        return "Please log in before checkout so we can verify your account."
    if not cart:
        # The model should only reach this tool after explicit confirmation.
        return "Your cart is empty. Please add items before checking out."

    try:
        with _get_http_client(timeout=12.0) as client:
            response = client.post(
                f"{BACKEND_API_URL}/checkout",
                json=cart,
                headers={"Authorization": f"Bearer {user_token}"}
            )
            if response.status_code == 200:
                data = response.json()
                order_id = data.get("orderId")
                new_balance = float(data.get("newBalance", 0))
                return (
                    f"Checkout successful! Order #NXG-{order_id} has been placed. "
                    f"Your remaining wallet balance is ${new_balance:.2f}."
                )
            error_data = response.json() if response.content else {"message": "Checkout failed."}
            msg = error_data.get("message") if isinstance(error_data, dict) else str(error_data)
            return f"Checkout could not be completed: {msg}"
    except Exception as err:
        return f"Error processing checkout: {err}"


# --------------------------------------------------------------------------------------
# Master Tool Registry
# --------------------------------------------------------------------------------------
# This list is exposed to Gemini. The name map resolves model-generated names
# back to the decorated Python tool implementations.
ALL_TOOLS = [
    search_catalog,
    get_product_details,
    get_product_reviews,
    compare_products,
    get_store_policy,
    check_wallet_balance,
    get_order_history,
    add_to_cart,
    prepare_checkout,
    complete_checkout,
    escalate_to_human_support,
]

TOOLS_BY_NAME = {t.name: t for t in ALL_TOOLS}
