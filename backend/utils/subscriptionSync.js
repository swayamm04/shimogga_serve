/**
 * Shared helpers for enforcing subscription expiration across public visibility
 * and business owner login credentials.
 */

function buildActivePublicBusinessFilter(now = new Date()) {
  return {
    status: 'approved',
    'subscription.status': { $in: ['active', 'expiring_soon'] },
    'subscription.expiryDate': { $gt: now },
  };
}

/**
 * Syncs a single business's subscription status and keeps its business-role owner's
 * `isActive` credential flag aligned:
 * - Expired or non-approved business -> deactivate owner credentials (unless owner has another active approved listing)
 * - Active/expiring_soon approved business -> reactivate owner credentials
 */
async function syncBusinessAndOwnerState(business, UserModel) {
  if (!business) return { status: 'expired', diffDays: 0 };

  const prevStatus = business.subscription?.status;
  const prevFeatured = business.isFeatured;
  const prevPriority = business.priorityScore;

  const { status, diffDays } = business.updateSubscriptionStatus();

  if (
    prevStatus !== business.subscription?.status ||
    prevFeatured !== business.isFeatured ||
    prevPriority !== business.priorityScore ||
    business.isModified()
  ) {
    await business.save();
  }

  if (business.owner && UserModel) {
    const ownerId = business.owner._id || business.owner;
    const owner = await UserModel.findById(ownerId).select('role isActive');
    if (owner && owner.role === 'business') {
      const shouldBeActive = status !== 'expired' && business.status === 'approved';
      if (shouldBeActive) {
        if (owner.isActive !== true) {
          owner.isActive = true;
          await owner.save();
        }
      } else if (owner.isActive !== false) {
        const BusinessModel = business.constructor;
        const hasOtherActiveListing = await BusinessModel.exists({
          _id: { $ne: business._id },
          owner: owner._id,
          ...buildActivePublicBusinessFilter(),
        });
        if (!hasOtherActiveListing) {
          owner.isActive = false;
          await owner.save();
        }
      }
    }
  }

  return { status, diffDays };
}

/**
 * Re-evaluates all businesses and ensures expired listings have `subscription.status = 'expired'`
 * and inactive business credentials, while active ones stay enabled.
 */
async function syncAllBusinessSubscriptions(BusinessModel, UserModel) {
  const allBusinesses = await BusinessModel.find();
  for (const business of allBusinesses) {
    await syncBusinessAndOwnerState(business, UserModel);
  }
}

module.exports = {
  buildActivePublicBusinessFilter,
  syncBusinessAndOwnerState,
  syncAllBusinessSubscriptions,
};
