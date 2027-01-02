import { AppError } from "../../utils/errors.js";

type RuleItem = { owner: { userId: string }; status: string } | null | undefined;

export function checkNewSwap(input: {
  requesterId: string;
  requesterStatus: string | undefined;
  offered: RuleItem;
  requested: RuleItem;
}) {
  const { requesterId, requesterStatus, offered, requested } = input;

  if (requesterStatus !== "active") {
    throw new AppError(403, "ACCOUNT_RESTRICTED", "Your account cannot request swaps");
  }
  if (!offered || !requested) {
    throw new AppError(404, "NOT_FOUND", "Item not found");
  }
  if (offered.owner.userId !== requesterId) {
    throw new AppError(403, "FORBIDDEN", "You can only offer your own item");
  }
  if (requested.owner.userId === requesterId) {
    throw new AppError(400, "VALIDATION_FAILED", "You cannot swap with yourself", {
      requestedItemId: "This is your own item",
    });
  }
  if (offered.status !== "ACTIVE" || requested.status !== "ACTIVE") {
    throw new AppError(409, "ITEM_UNAVAILABLE", "This item is not available");
  }
  return { offered, requested };
}