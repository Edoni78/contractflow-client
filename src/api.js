/**
 * ContractFlow API helpers. JSON camelCase; send X-Organization-Id on all calls except org bootstrap.
 */

function buildUrl(baseUrl, path) {
  const base = (baseUrl || '').replace(/\/$/, '');
  if (!base) return path.startsWith('/') ? path : `/${path}`;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function apiRequest(baseUrl, path, options = {}) {
  const {
    method = 'GET',
    body,
    organizationId,
    skipOrganizationHeader = false,
  } = options;

  const headers = { 'Content-Type': 'application/json' };
  if (!skipOrganizationHeader && organizationId) {
    headers['X-Organization-Id'] = organizationId;
  }

  const res = await fetch(buildUrl(baseUrl, path), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  if (res.status !== 204 && res.status !== 205) {
    const text = await res.text();
    if (text) {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
      } else {
        data = text;
      }
    }
  }

  return {
    ok: res.ok,
    status: res.status,
    statusText: res.statusText,
    data,
    location: res.headers.get('Location'),
  };
}

/** Best-effort id from POST 201 bodies or Location header. */
export function extractCreatedId({ data, location }) {
  if (data && typeof data === 'object' && data.id != null) {
    return String(data.id);
  }
  if (typeof data === 'string' && /^[0-9a-f-]{36}$/i.test(data.trim())) {
    return data.trim();
  }
  if (location) {
    const m = String(location).match(
      /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i
    );
    if (m) return m[1];
  }
  return null;
}

export function createOrganization(baseUrl, { name }) {
  return apiRequest(baseUrl, '/api/Organizations', {
    method: 'POST',
    body: { name },
    skipOrganizationHeader: true,
  });
}

export function getOrganization(baseUrl, id, organizationId) {
  return apiRequest(baseUrl, `/api/Organizations/${encodeURIComponent(id)}`, {
    organizationId,
  });
}

export function createUser(baseUrl, organizationId, body) {
  return apiRequest(baseUrl, '/api/Users', {
    method: 'POST',
    body,
    organizationId,
  });
}

export function getUser(baseUrl, id, organizationId) {
  return apiRequest(baseUrl, `/api/Users/${encodeURIComponent(id)}`, {
    organizationId,
  });
}

export function listDocuments(baseUrl, organizationId) {
  return apiRequest(baseUrl, '/api/Documents', { organizationId });
}

export function getDocument(baseUrl, documentId, organizationId) {
  return apiRequest(
    baseUrl,
    `/api/Documents/${encodeURIComponent(documentId)}`,
    { organizationId }
  );
}

export function createDocument(baseUrl, organizationId, body) {
  return apiRequest(baseUrl, '/api/Documents', {
    method: 'POST',
    body,
    organizationId,
  });
}

export function startApproval(baseUrl, documentId, organizationId, body) {
  return apiRequest(
    baseUrl,
    `/api/Documents/${encodeURIComponent(documentId)}/approval`,
    {
      method: 'POST',
      body,
      organizationId,
    }
  );
}

export function approveStep(baseUrl, documentId, organizationId, body) {
  return apiRequest(
    baseUrl,
    `/api/Documents/${encodeURIComponent(documentId)}/approve`,
    {
      method: 'POST',
      body,
      organizationId,
    }
  );
}

export function rejectStep(baseUrl, documentId, organizationId, body) {
  return apiRequest(
    baseUrl,
    `/api/Documents/${encodeURIComponent(documentId)}/reject`,
    {
      method: 'POST',
      body,
      organizationId,
    }
  );
}

export function addDocumentVersion(baseUrl, documentId, organizationId, body) {
  return apiRequest(
    baseUrl,
    `/api/Documents/${encodeURIComponent(documentId)}/versions`,
    {
      method: 'POST',
      body,
      organizationId,
    }
  );
}
