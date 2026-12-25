import { prisma } from "./prisma";

export interface FulfillmentResult {
  success: boolean;
  message: string;
  error?: string;
}

/**
 * Fulfill a data bundle order.
 *
 * This is structured as a standalone function so it can be swapped
 * from a manual admin action to an automated aggregator API call later.
 */
export async function fulfillOrder(orderId: string): Promise<FulfillmentResult> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { bundle: { include: { network: true } } },
  });

  if (!order) {
    return { success: false, message: "Order not found", error: "NOT_FOUND" };
  }

  if (order.status === "FULFILLED") {
    return { success: false, message: "Order already fulfilled", error: "ALREADY_FULFILLED" };
  }

  if (order.status === "FAILED") {
    return { success: false, message: "Order is failed", error: "ORDER_FAILED" };
  }

  // Check wallet balance
  const walletBalance = await getWalletBalance();
  if (walletBalance < Number(order.bundle.costPrice)) {
    return {
      success: false,
      message: "Insufficient wallet balance. Please top up.",
      error: "INSUFFICIENT_BALANCE",
    };
  }

  try {
    // TODO: Replace with actual aggregator API call
    // Example: await aggregatorClient.purchaseData(order.customerPhone, order.bundle.dataSize, order.bundle.network.name);

    // For now, simulate fulfillment (manual admin action)
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: "FULFILLED",
        fulfilledAt: new Date(),
      },
    });

    return { success: true, message: "Order fulfilled successfully" };
  } catch (error) {
    return {
      success: false,
      message: "Failed to fulfill order",
      error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
    };
  }
}

/**
 * Calculate wallet balance from top-ups minus cost of fulfilled orders.
 */
export async function getWalletBalance(): Promise<number> {
  const topUps = await prisma.walletTopUp.aggregate({
    _sum: { amount: true },
  });

  const fulfilledOrders = await prisma.order.aggregate({
    where: { status: "FULFILLED" },
    _sum: { amount: true },
  });

  const totalTopUps = Number(topUps._sum.amount ?? 0);
  const totalSpent = Number(fulfilledOrders._sum.amount ?? 0);

  return totalTopUps - totalSpent;
}
