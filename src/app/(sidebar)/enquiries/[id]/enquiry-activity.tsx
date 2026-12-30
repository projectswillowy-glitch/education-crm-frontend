'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { format, isToday, isYesterday } from 'date-fns';
import Image from 'next/image';
import { metricPalette } from '@/lib/metric-palette';
import { CalendarPlus, Check, PhoneCall, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { QuickAction } from './quick-action';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getActivity, recordActivity, type ActivityInput, type EnquiryActivityData } from './activity-actions';

type FollowUp = EnquiryActivityData['followUps'][number];
type Editor = { type: 'call' } | { type: 'schedule' } | { type: 'complete'; item: FollowUp };

function day(date: Date) {
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'd MMM yyyy');
}

function historyEntries(data: EnquiryActivityData) {
  const entries = [
    ...data.calls.map(call => ({
      key: 'call-' + call.id,
      date: new Date(call.callDate),
      pending: null,
      title: call.outcome || 'Call logged',
      byline: call.createdBy.name + ' logged a call',
      detail: call.duration != null ? call.duration + ' min' : '',
      notes: call.notes,
    })),
    ...data.followUps.map(item => {
      const pending = item.status === 'PENDING';
      return {
        key: 'follow-up-' + item.id,
        date: new Date(pending ? item.scheduledAt : item.updatedAt),
        pending: pending ? item : null,
        title: pending ? 'Follow-up' : item.outcome || 'Follow-up completed',
        byline: (pending ? 'Scheduled by ' : 'Follow-up scheduled by ') + item.createdBy.name,
        detail: pending ? '' : 'Due ' + format(new Date(item.scheduledAt), 'd MMM yyyy, h:mm a'),
        notes: item.notes,
      };
    }),
  ];

  // Show outstanding work in due order, then the most recent interactions.
  return entries.sort((a, b) => {
    if (a.pending && b.pending) return a.date.getTime() - b.date.getTime();
    if (a.pending) return -1;
    if (b.pending) return 1;
    return b.date.getTime() - a.date.getTime();
  });
}

export function EnquiryActivity({ enquiryId, initialData }: { enquiryId: string; initialData?: EnquiryActivityData | null }) {
  const [data, setData] = useState<EnquiryActivityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [saving, setSaving] = useState(false);
  const [now, setNow] = useState(Date.now);

  const refresh = useCallback(async () => {
    try {
      setData(await getActivity(enquiryId));
    } catch {
      setData(null);
    } finally {
      setLoading(false);
      setNow(Date.now());
    }
  }, [enquiryId]);

  useEffect(() => {
    if (initialData) { setData(initialData); setLoading(false); } else { void refresh(); }
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, [refresh, initialData]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || saving) return;
    const values = new FormData(event.currentTarget);
    const outcome = String(values.get('outcome') || '').trim();
    const notes = String(values.get('notes') || '').trim();
    let input: ActivityInput;
    if (editor.type === 'complete') {
      input = { type: 'complete', followUpId: editor.item.id, outcome };
    } else {
      const date = new Date(String(values.get('time')));
      if (editor.type === 'call') {
        if (date.getTime() > Date.now()) return toast.error('Call time cannot be in the future');
        const duration = values.get('duration');
        input = { type: 'call', callDate: date.toISOString(), duration: duration ? Number(duration) : undefined, outcome, notes };
      } else {
        if (date.getTime() <= Date.now()) return toast.error('Select a future follow-up time');
        input = { type: 'schedule', scheduledAt: date.toISOString(), notes };
      }
    }

    setSaving(true);
    try {
      const result = await recordActivity(enquiryId, input);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      setEditor(null);
      toast.success({ call: 'Call logged', schedule: 'Follow-up scheduled', complete: 'Follow-up completed' }[editor.type]);
      await refresh();
    } catch {
      toast.error('Unable to save activity. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const activityStyle = `h-full gap-0 overflow-hidden border-border/70 py-0 shadow-none ${metricPalette.blue}`;
  if (loading) return <Card className={activityStyle}><p role="status" className="p-5 text-sm">Loading activity…</p></Card>;
  if (!data) return (
    <Card className={`${activityStyle} items-center justify-center gap-3 p-5`}>
      <p role="alert">Could not load activity.</p>
      <Button variant="outline" onClick={refresh}>Retry</Button>
    </Card>
  );

  const history = historyEntries(data);

  return (
    <Card className={activityStyle}>
      <div className="flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-foreground/10 px-4 py-2">
        <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight xl:text-lg">
          <Image src="/images/dashboard/pending-follow-ups.webp" alt="" width={44} height={44}
            className="size-10 shrink-0 object-contain" unoptimized />
          Activity History
        </h2>
        <div className="flex gap-2">
          <QuickAction label="Log Call" icon={PhoneCall} className="size-9"
            onClick={() => setEditor({ type: 'call' })} />
          <QuickAction label="Schedule Follow-up" icon={CalendarPlus}
            className="size-9 border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
            onClick={() => setEditor({ type: 'schedule' })} />
        </div>
      </div>
      <CardContent
        className="min-h-0 overflow-y-auto overscroll-contain px-4 [overflow-wrap:anywhere] max-lg:max-h-[75dvh] xl:px-5"
        role="region"
        aria-label="Activity timeline"
        tabIndex={0}
      >
        {data.assignedTo && (
          <div className="flex items-center gap-3 border-b border-foreground/10 py-4">
            <UserRound className="size-9 shrink-0 rounded-full bg-card/80 p-2 text-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Assigned Staff</p>
              <p className="text-sm font-semibold">{data.assignedTo}</p>
            </div>
          </div>
        )}
        <section className="py-5">
          {!history.length && <p className="text-sm text-muted-foreground">No calls or follow-ups yet.</p>}
          <ol className="relative ml-1">
            {history.map((entry, index) => {
              const item = entry.pending;
              const overdue = item && entry.date.getTime() < now;
              const previous = history[index - 1];
              const showDate = !previous || day(previous.date) !== day(entry.date);
              return (
                <li key={entry.key} className="relative pl-5 pb-5 text-sm last:pb-0">
                  {index < history.length - 1 && (
                    <span aria-hidden="true" className="absolute top-2 -bottom-2 left-0 w-px bg-foreground/15" />
                  )}
                  {showDate && (
                    <h3 className="mb-2 text-xs font-medium text-muted-foreground">{day(entry.date)}</h3>
                  )}
                  <div className="relative space-y-1">
                    <span aria-hidden="true" className={`absolute top-1.5 -left-5 size-2 -translate-x-1/2 rounded-full ring-4 ring-card/80 ${overdue ? 'bg-red-500' : item ? 'bg-violet-500' : 'bg-slate-500'}`} />
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                      <p className="min-w-0 font-semibold">{entry.title}</p>
                      <time className="text-xs text-muted-foreground" dateTime={entry.date.toISOString()}>
                        {format(entry.date, 'h:mm a')}
                      </time>
                    </div>
                    {item && (
                      <div className="flex items-center justify-between gap-2">
                        <span className={overdue ? 'text-xs font-semibold text-destructive' : 'text-xs font-semibold text-violet-700 dark:text-violet-200'}>
                          {overdue ? 'Overdue' : 'Upcoming'}
                        </span>
                        <QuickAction label="Mark complete" icon={Check} className="size-8 bg-card text-emerald-600"
                          disabled={saving} onClick={() => setEditor({ type: 'complete', item })} />
                      </div>
                    )}
                    <p className="text-xs leading-relaxed text-muted-foreground">{entry.byline}{entry.detail && ' · ' + entry.detail}</p>
                    {entry.notes && <p className="whitespace-pre-wrap pt-1 leading-relaxed">{entry.notes}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </CardContent>
      <Dialog open={!!editor} onOpenChange={open => { if (!open && !saving) setEditor(null); }}>
        <DialogContent>
          {editor && (
            <form className="space-y-4" onSubmit={save}>
              <DialogHeader>
                <DialogTitle>{{ call: 'Log Call', schedule: 'Schedule Follow-up', complete: 'Complete Follow-up' }[editor.type]}</DialogTitle>
                <DialogDescription>
                  {editor.type === 'complete' ? editor.item.notes : 'Dates and times use your local time zone.'}
                </DialogDescription>
              </DialogHeader>
              {editor.type !== 'complete' && (
                <div className="space-y-2">
                  <Label htmlFor="activity-time">{editor.type === 'call' ? 'Call time' : 'Due date and time'}</Label>
                  <Input id="activity-time" type="datetime-local" name="time" required
                    defaultValue={editor.type === 'call' ? format(new Date(), "yyyy-MM-dd'T'HH:mm") : undefined} />
                </div>
              )}
              {editor.type === 'call' && (
                <div className="space-y-2">
                  <Label htmlFor="call-duration">Duration in minutes (optional)</Label>
                  <Input id="call-duration" name="duration" type="number" min={0} max={1440} />
                </div>
              )}
              {editor.type !== 'schedule' && (
                <div className="space-y-2">
                  <Label htmlFor="activity-outcome">Outcome</Label>
                  <Input name="outcome" id="activity-outcome" required maxLength={200} pattern=".*\S.*" />
                </div>
              )}
              {editor.type !== 'complete' && (
                <div className="space-y-2">
                  <Label htmlFor="activity-notes">{editor.type === 'call' ? 'Notes (optional)' : 'Follow-up notes'}</Label>
                  <Textarea name="notes" id="activity-notes" maxLength={4000} required={editor.type === 'schedule'} />
                </div>
              )}
              <DialogFooter>
                <Button type="button" variant="outline" disabled={saving} onClick={() => setEditor(null)}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
