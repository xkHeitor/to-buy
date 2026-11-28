import type { Invitation } from "./entities";

export const INVITATION_TTL_DAYS = 7;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isInvitationExpired(invitation: Invitation, now: Date): boolean {
  return invitation.expiresAt.getTime() <= now.getTime();
}

export function canAcceptInvitation(invitation: Invitation, userEmail: string, now: Date): boolean {
  return (
    invitation.status === "pending" &&
    !isInvitationExpired(invitation, now) &&
    normalizeEmail(invitation.inviteeEmail) === normalizeEmail(userEmail)
  );
}
