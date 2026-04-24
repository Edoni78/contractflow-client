import DocumentsPanel from './DocumentsPanel';
import OrganizationsPanel from './OrganizationsPanel';
import UsersPanel from './UsersPanel';

export default function DeveloperSection({
  effectiveBase,
  organizationId,
  onOrgCreated,
}) {
  return (
    <>
      <OrganizationsPanel
        effectiveBase={effectiveBase}
        organizationId={organizationId}
        onOrgCreated={onOrgCreated}
      />
      <UsersPanel effectiveBase={effectiveBase} organizationId={organizationId} />
      <DocumentsPanel effectiveBase={effectiveBase} organizationId={organizationId} />
    </>
  );
}
