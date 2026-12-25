import { prisma } from "./prisma";

export async function logActivity(params: {
  action: string;
  entity: string;
  entityId?: string;
  details?: string;
  adminName?: string;
}) {
  try {
    await prisma.activityLog.create({
      data: {
        action: params.action,
        entity: params.entity,
        entityId: params.entityId || null,
        details: params.details || null,
        adminName: params.adminName || null,
      },
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
}
