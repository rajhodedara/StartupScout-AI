'use server'

import { prisma } from 'db';
import { revalidatePath } from 'next/cache';

// ── Existing pipeline action ──────────────────────────────────
export async function fetchLatestStartups() {
  try {
    const res = await fetch('http://127.0.0.1:3001/api/run-pipeline', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({}),
      cache: 'no-store'
    });
    
    if (!res.ok) {
      throw new Error(`Failed to trigger pipeline: ${res.statusText}`);
    }
    
    return { success: true };
  } catch (error: any) {
    console.error('Error fetching latest startups:', error);
    return { success: false, error: error.message };
  }
}

// ── CRM Actions ───────────────────────────────────────────────

const DEFAULT_USER_EMAIL = 'default@startupscout.local';

/** Get or create the default user (no auth system yet) */
async function getDefaultUser() {
  let user = await prisma.user.findUnique({
    where: { email: DEFAULT_USER_EMAIL },
  });
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: DEFAULT_USER_EMAIL,
        role: 'USER',
      },
    });
  }
  return user;
}

export type ApplicationStage = 'INTERESTED' | 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED';

/** Track a startup — creates or updates the CRM entry */
export async function trackApplication(startupId: string, stage: ApplicationStage) {
  try {
    const user = await getDefaultUser();

    // Upsert: if already tracking this startup, update the stage
    const existing = await prisma.applicationCRM.findFirst({
      where: { user_id: user.id, startup_id: startupId },
    });

    if (existing) {
      await prisma.applicationCRM.update({
        where: { id: existing.id },
        data: { stage },
      });
    } else {
      await prisma.applicationCRM.create({
        data: {
          user_id: user.id,
          startup_id: startupId,
          stage,
        },
      });
    }

    revalidatePath('/applications');
    revalidatePath(`/startup/${startupId}`);
    return { success: true };
  } catch (error: any) {
    console.error('Error tracking application:', error);
    return { success: false, error: error.message };
  }
}

/** Update the stage of an existing application */
export async function updateApplicationStage(applicationId: string, newStage: ApplicationStage) {
  try {
    await prisma.applicationCRM.update({
      where: { id: applicationId },
      data: { stage: newStage },
    });

    revalidatePath('/applications');
    return { success: true };
  } catch (error: any) {
    console.error('Error updating application stage:', error);
    return { success: false, error: error.message };
  }
}

/** Update notes on an application */
export async function updateApplicationNotes(applicationId: string, notes: string) {
  try {
    await prisma.applicationCRM.update({
      where: { id: applicationId },
      data: { notes },
    });

    revalidatePath('/applications');
    return { success: true };
  } catch (error: any) {
    console.error('Error updating notes:', error);
    return { success: false, error: error.message };
  }
}

/** Remove a tracked application */
export async function removeApplication(applicationId: string) {
  try {
    const app = await prisma.applicationCRM.findUnique({
      where: { id: applicationId },
    });

    await prisma.applicationCRM.delete({
      where: { id: applicationId },
    });

    revalidatePath('/applications');
    if (app) {
      revalidatePath(`/startup/${app.startup_id}`);
    }
    return { success: true };
  } catch (error: any) {
    console.error('Error removing application:', error);
    return { success: false, error: error.message };
  }
}
