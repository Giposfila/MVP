import type { Claim, ClaimListResponse, ExportResponse } from '../types';

const API_BASE = '/api/v1';

export async function createClaim(content: string): Promise<Claim> {
  const response = await fetch(`${API_BASE}/claims`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content_body: content,
      source_platform: 'Web'
    })
  });
  
  if (!response.ok) {
    throw new Error('Failed to create claim');
  }
  
  return response.json();
}

export async function getClaim(claimId: string): Promise<Claim> {
  const response = await fetch(`${API_BASE}/claims/${claimId}`);
  
  if (!response.ok) {
    throw new Error('Failed to get claim');
  }
  
  return response.json();
}

export async function listClaims(page = 1, pageSize = 10): Promise<ClaimListResponse> {
  const response = await fetch(`${API_BASE}/claims?page=${page}&page_size=${pageSize}`);
  
  if (!response.ok) {
    throw new Error('Failed to list claims');
  }
  
  return response.json();
}

export async function exportClaim(claimId: string): Promise<ExportResponse> {
  const response = await fetch(`${API_BASE}/claims/${claimId}/export`, {
    method: 'POST'
  });
  
  if (!response.ok) {
    throw new Error('Failed to export claim');
  }
  
  return response.json();
}

export function pollClaim(claimId: string, callback: (claim: Claim) => void, interval = 2000) {
  const poll = async () => {
    try {
      const claim = await getClaim(claimId);
      callback(claim);
      
      if (claim.status === 'completed' || claim.status === 'error') {
        return;
      }
      
      setTimeout(poll, interval);
    } catch {
      setTimeout(poll, interval);
    }
  };
  
  poll();
}
