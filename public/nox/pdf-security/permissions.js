const stampPattern = /\be[ -]?stamp(?:ing)?\b|\bSHCIL\b|stock holding corporation of india|stamp duty certificate/i;
export const hasStampText = text => stampPattern.test(text);

export const signatureWarning = 'This document contains digital signatures. Modifying it may invalidate or remove existing signatures. Your original document will remain unchanged.';
export const stampWarning = 'Changes to this e-stamped document may affect its integrity or verification. Retain the original document for official use.';
export const encryptionWarning = 'The output will be an unencrypted copy. Anyone with the copy will be able to open it. The original PDF will keep its protection.';

const requiredPermissions = {
  inspect: [],
  merge: ['modifyassembly', 'extract'],
  split: ['modifyassembly', 'extract'],
  extract: ['extract'],
  rearrange: ['modifyassembly'],
  delete: ['modifyassembly'],
  rotate: ['modifyassembly'],
};

export const manualStampLabel = 'This document is e-stamped';

export function permissionIssue(security, operation) {
  const required = requiredPermissions[operation];
  if (!required) return 'This PDF operation is unsupported.';
  if (operation === 'inspect') return '';
  if (!security.mdpKnown) return 'Permission restricted. The PDF’s certification or field permissions could not be reliably determined.';
  if (security.certified || security.fieldRestricted) {
    return security.certified
      ? 'Permission restricted. This PDF’s DocMDP certification does not allow the toolkit to rewrite or assemble its pages.'
      : 'Permission restricted. This PDF has locked fields (FieldMDP) that the toolkit cannot preserve while rewriting its pages.';
  }
  if (security.encrypted && security.credential !== 'owner') {
    if (required.some(permission => security.permissions[permission] !== true)) {
      return 'Permission restricted. This operation requires the owner / permissions password.';
    }
    if (security.editingRestricted) {
      return 'Permission restricted. The owner / permissions password is required to create an unencrypted copy of this restricted PDF.';
    }
  }
  return '';
}

export function securityWarnings(security, manualStamp = false) {
  const warnings = [];
  if (security.signed) warnings.push(signatureWarning);
  if (security.stamped || manualStamp) warnings.push(stampWarning);
  if (security.encrypted) warnings.push(encryptionWarning);
  return warnings;
}

export function securityLabels(security) {
  const labels = [];
  if (security.signed) labels.push('Digital signature detected');
  if (security.certified) labels.push('Certified');
  if (security.fieldRestricted) labels.push('Fields restricted');
  if (security.passwordProtected) labels.push('Password-protected');
  if (security.encrypted) labels.push('Encrypted');
  if (security.editingRestricted) labels.push('Editing restricted');
  if (security.scanned) labels.push('Likely scanned');
  if (security.stamped) labels.push('Potential e-stamp');
  return labels;
}
