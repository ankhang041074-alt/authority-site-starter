import { NextResponse } from 'next/server';

export const maxDuration = 25;

interface SubscribePayload {
  email?: unknown;
  list?: unknown;
  sourcePath?: unknown;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function syncToButtondown(
  apiKey: string,
  cleanEmail: string,
): Promise<{ ok: boolean; status: string }> {
  try {
    const upstream = await fetch('https://api.buttondown.com/v1/subscribers', {
      method: 'POST',
      headers: {
        Authorization: `Token ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'AuthoritySiteStarter/1.0',
      },
      body: JSON.stringify({
        email_address: cleanEmail,
        tags: ['newsletter-web'],
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (upstream.ok) {
      return { ok: true, status: 'subscribed' };
    }

    const errText = await upstream.text();
    const lowerErr = errText.toLowerCase();
    if (
      upstream.status === 400 &&
      (lowerErr.includes('already') ||
        lowerErr.includes('subscribed') ||
        lowerErr.includes('exists'))
    ) {
      return { ok: true, status: 'already_subscribed' };
    }

    return {
      ok: false,
      status:
        upstream.status === 403
          ? 'paused_pending_review (403)'
          : `upstream_${upstream.status}`,
    };
  } catch {
    return { ok: false, status: 'network_error' };
  }
}

async function notifyOwnerViaCloudflare(opts: {
  notifierUrl: string;
  notifierSecret: string;
  email: string;
  list: string;
  source: string;
  buttondownStatus: string;
  submittedAt: string;
}): Promise<boolean> {
  try {
    const res = await fetch(opts.notifierUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${opts.notifierSecret}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        email: opts.email,
        list: opts.list,
        source: opts.source,
        buttondownStatus: opts.buttondownStatus,
        submittedAt: opts.submittedAt,
      }),
      signal: AbortSignal.timeout(20000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  let payload: SubscribePayload;
  try {
    payload = (await request.json()) as SubscribePayload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const cleanEmail =
    typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 254) {
    return NextResponse.json(
      { error: 'Please provide a valid email address' },
      { status: 400 },
    );
  }

  const list =
    typeof payload.list === 'string' && payload.list.trim()
      ? payload.list.trim().slice(0, 120)
      : 'The Sift Dispatch';
  const sourcePath =
    typeof payload.sourcePath === 'string' && payload.sourcePath.trim()
      ? payload.sourcePath.trim().slice(0, 200)
      : '/';

  const apiKey = process.env.BUTTONDOWN_API_KEY?.trim();
  const notifierUrl = process.env.LEAD_NOTIFIER_URL?.trim();
  const notifierSecret = process.env.LEAD_NOTIFIER_SECRET?.trim();
  const hasNotifier = Boolean(notifierUrl && notifierSecret);

  if (!apiKey && !hasNotifier) {
    return NextResponse.json(
      { error: 'Newsletter service is not configured' },
      { status: 503 },
    );
  }

  const buttondownResult = apiKey
    ? await syncToButtondown(apiKey, cleanEmail)
    : { ok: false, status: 'not_configured' };

  const notifiedOwner = hasNotifier
    ? await notifyOwnerViaCloudflare({
        notifierUrl: notifierUrl!,
        notifierSecret: notifierSecret!,
        email: cleanEmail,
        list,
        source: sourcePath,
        buttondownStatus: buttondownResult.status,
        submittedAt: new Date().toISOString(),
      })
    : false;

  if (notifiedOwner || buttondownResult.ok) {
    return NextResponse.json(
      {
        ok: true,
        status:
          buttondownResult.status === 'already_subscribed'
            ? 'already_subscribed'
            : 'subscribed',
        notifiedOwner,
        buttondownSynced: buttondownResult.ok,
      },
      { status: 200 },
    );
  }

  return NextResponse.json(
    { error: 'Unable to process subscription right now' },
    { status: 502 },
  );
}
