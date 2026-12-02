const AuditLog = require('../models/AuditLog');

function getClientIp(req) {
  if (!req) return '';
  const forwarded = req.headers?.['x-forwarded-for'];
  const raw = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.ip || req.socket?.remoteAddress || '';
  if (raw === '::1' || raw === '::ffff:127.0.0.1') return '127.0.0.1';
  return String(raw || '').replace(/^::ffff:/, '');
}

/**
 * Records an activity entry exclusively for Super Admin actions and Business logins/changes.
 */
async function recordAuditLog({ req, user, action, summary, targetType = 'Auth', targetName = '' }) {
  try {
    if (!user || !['admin', 'business'].includes(user.role)) return;

    await AuditLog.create({
      actor: user._id || user.id || null,
      actorName: user.name || (user.role === 'admin' ? 'Super Admin' : 'Business Owner'),
      actorEmail: user.email || '',
      actorRole: user.role,
      action: String(action || '').trim().toUpperCase(),
      summary: String(summary || '').trim(),
      targetType,
      targetName: String(targetName || '').trim(),
      ip: getClientIp(req),
    });
  } catch (err) {
    console.warn('Audit log write skipped:', err.message);
  }
}

module.exports = { recordAuditLog };
