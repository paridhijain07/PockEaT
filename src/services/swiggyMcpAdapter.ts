import { DISHES, DEFAULT_DELIVERY_FEE } from '../data/dishes';
import type { Dish } from '../types';

export interface McpTraceEntry {
  id: string;
  tool: 'searchDishes' | 'getRestaurantMenu' | 'buildCart';
  layer: 'Swiggy MCP (Mock active)' | 'Swiggy MCP (Live)';
  summary: string;
  requiresApproval: boolean;
  timestamp: number;
}

const traceLog: McpTraceEntry[] = [
  {
    id: 'trace-boot',
    tool: 'searchDishes',
    layer: 'Swiggy MCP (Mock active)',
    summary: 'Loaded 24 campus regional dishes for Sunrise Institute of Technology',
    requiresApproval: false,
    timestamp: Date.now(),
  },
];

const traceListeners = new Set<() => void>();

function recordTrace(entry: Omit<McpTraceEntry, 'id' | 'timestamp'>) {
  traceLog.unshift({
    ...entry,
    id: `mcp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
  });
  if (traceLog.length > 12) traceLog.pop();
  traceListeners.forEach((fn) => fn());
}

export function getMcpTraceLog(): McpTraceEntry[] {
  return [...traceLog];
}

export function subscribeMcpTrace(listener: () => void): () => void {
  traceListeners.add(listener);
  return () => traceListeners.delete(listener);
}

export interface CartItem {
  dishId: string;
  quantity: number;
  isHalfPlate?: boolean;
}

export interface CartPreview {
  source: 'mock' | 'swiggy-mcp';
  items: Array<{
    dish: Dish;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
  requiresUserApproval: boolean;
  approvalNote: string;
}

export interface FoodDataSource {
  readonly kind: 'mock' | 'swiggy-mcp';
  readonly label: string;
  searchDishes(query: string, filters?: { maxPrice?: number; state?: string; vegOnly?: boolean }): Promise<Dish[]>;
  getRestaurantMenu(restaurantId: string): Promise<Dish[]>;
  buildCart(items: CartItem[]): Promise<CartPreview>;
}

/**
 * Default local mock implementation backed by src/data/dishes.ts.
 * Guarantees 100% offline reliability during the competition demo.
 */
export class MockDataSource implements FoodDataSource {
  readonly kind = 'mock' as const;
  readonly label = 'Mock data';

  async searchDishes(
    query: string,
    filters?: { maxPrice?: number; state?: string; vegOnly?: boolean }
  ): Promise<Dish[]> {
    const q = query.trim().toLowerCase();
    const matches = DISHES.filter((dish) => {
      if (filters?.vegOnly && !dish.veg) return false;
      if (filters?.state && dish.state.toLowerCase() !== filters.state.toLowerCase()) return false;
      if (typeof filters?.maxPrice === 'number' && dish.price > filters.maxPrice) return false;
      if (!q) return true;
      return (
        dish.name.toLowerCase().includes(q) ||
        dish.state.toLowerCase().includes(q) ||
        dish.restaurant.toLowerCase().includes(q) ||
        dish.description.toLowerCase().includes(q) ||
        dish.moods.some((m) => m.includes(q))
      );
    });
    recordTrace({
      tool: 'searchDishes',
      layer: 'Swiggy MCP (Mock active)',
      summary: `Query "${query || 'campus picks'}"${filters?.maxPrice ? ` ≤₹${filters.maxPrice}` : ''} → ${matches.length} dishes`,
      requiresApproval: false,
    });
    return matches;
  }

  async getRestaurantMenu(restaurantId: string): Promise<Dish[]> {
    const menu = DISHES.filter((dish) => dish.restaurantId === restaurantId);
    recordTrace({
      tool: 'getRestaurantMenu',
      layer: 'Swiggy MCP (Mock active)',
      summary: `Menu lookup ${restaurantId} → ${menu.length} item(s)`,
      requiresApproval: false,
    });
    return menu;
  }

  async buildCart(items: CartItem[]): Promise<CartPreview> {
    const resolved = items
      .map((item) => {
        const dish = DISHES.find((d) => d.id === item.dishId);
        if (!dish) return null;
        return {
          dish,
          quantity: item.quantity,
          lineTotal: dish.price * item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const subtotal = resolved.reduce((acc, row) => acc + row.lineTotal, 0);
    const deliveryFee = resolved.length > 0 ? DEFAULT_DELIVERY_FEE : 0;

    recordTrace({
      tool: 'buildCart',
      layer: 'Swiggy MCP (Mock active)',
      summary: `Combined cart preview (${resolved.map((r) => r.dish.name).join(', ')}) · ₹${subtotal + deliveryFee}`,
      requiresApproval: true,
    });

    return {
      source: 'mock',
      items: resolved,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      requiresUserApproval: true,
      approvalNote: 'Simulated cart preview — no live Swiggy checkout or payment is triggered.',
    };
  }
}

export interface SwiggyMcpConfig {
  endpointUrl?: string;
  /** Tool names must be verified against official Swiggy MCP documentation before enabling. */
  toolNames?: {
    searchDishes?: string;
    getRestaurantMenu?: string;
    updateCart?: string;
  };
}

/**
 * Stub adapter for connecting PockEaT to Swiggy MCP once official access & tool schemas are confirmed.
 * Half-Plate matching and Pocket Meter intentionally remain custom layers on top of this data source.
 */
export class SwiggyMcpDataSource implements FoodDataSource {
  readonly kind = 'swiggy-mcp' as const;
  readonly label = 'Swiggy MCP';
  private readonly config: SwiggyMcpConfig;
  private readonly fallback = new MockDataSource();

  constructor(config: SwiggyMcpConfig = {}) {
    this.config = config;
  }

  isConfigured(): boolean {
    return Boolean(this.config.endpointUrl);
  }

  async searchDishes(
    query: string,
    filters?: { maxPrice?: number; state?: string; vegOnly?: boolean }
  ): Promise<Dish[]> {
    // TODO(swiggy-mcp): Verify official Swiggy MCP auth (OAuth/session token) and exact search tool name,
    // then call MCP tools/call with `this.config.toolNames?.searchDishes` and map response to Dish[].
    if (!this.isConfigured()) {
      return this.fallback.searchDishes(query, filters);
    }
    return this.fallback.searchDishes(query, filters);
  }

  async getRestaurantMenu(restaurantId: string): Promise<Dish[]> {
    // TODO(swiggy-mcp): Call verified Swiggy MCP menu-lookup tool (`this.config.toolNames?.getRestaurantMenu`)
    // and normalize menu items into Dish[].
    return this.fallback.getRestaurantMenu(restaurantId);
  }

  async buildCart(items: CartItem[]): Promise<CartPreview> {
    // TODO(swiggy-mcp): Invoke Swiggy MCP cart preview/update tool (`this.config.toolNames?.updateCart`)
    // with explicit user confirmation before any order mutation.
    const preview = await this.fallback.buildCart(items);
    return {
      ...preview,
      source: this.isConfigured() ? 'swiggy-mcp' : 'mock',
      requiresUserApproval: true,
      approvalNote: this.isConfigured()
        ? 'Requires explicit student approval before updating Swiggy cart.'
        : 'Swiggy MCP endpoint not configured — falling back to Mock data.',
    };
  }
}

export function createFoodDataSource(): FoodDataSource {
  const mcpUrl = import.meta.env.VITE_SWIGGY_MCP_URL as string | undefined;
  if (mcpUrl) {
    return new SwiggyMcpDataSource({ endpointUrl: mcpUrl });
  }
  return new MockDataSource();
}

export const foodDataSource: FoodDataSource = createFoodDataSource();
