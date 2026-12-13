'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Check, CircleCheck, Eye, EyeOff, GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import Button from '@/components/Button';
import { TextAreaField, TextField } from '@/components/FormFields';
import { useNavigationGuard } from '@/components/NavigationGuard';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import {
  ActionMessage,
  ConfirmDialog,
  EmptyRow,
  FixedValue,
  FormDialog,
  HeaderRow,
  IconButton,
  Notice,
  RowMenu,
  SectionHeader,
  Status,
  Table,
  UsedBy,
  plural,
  useAdminAction,
} from './AdminParts';
import { LIST_INFO } from './sectionInfo';

const ValueDialog = ({ list, editing, isBusy, onSave, onClose }) => {
  const info = LIST_INFO[list];
  const value = editing === 'new' ? null : editing;
  const isLevel = list === 'confidentialityLevels';
  const [form, setForm] = useState({ name: value?.name ?? '', label: value?.label ?? '', description: value?.description ?? '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);

  const bind = (field) => ({
    id: `value-${field}`,
    value: form[field],
    error: errors[field],
    onChange: (text) => {
      setForm((current) => ({ ...current, [field]: text }));
      setErrors((current) => ({ ...current, [field]: undefined }));
    },
  });

  const submit = async () => {
    const found = {};
    if (!form.name.trim()) found.name = 'Enter a name.';
    if (isLevel && !form.label.trim()) found.label = 'Enter what the level is called.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const result = await onSave({ list, id: value?.id, ...form });
    if (result.error) setError(result.error);
    else onClose();
  };

  return (
    <FormDialog
      open
      title={value ? `Edit ${value.name}` : `Add a ${info.one}`}
      description={`The description helps submitters choose. Forms offer ${info.title.toLowerCase()} in the order of this list.`}
      error={error}
      isBusy={isBusy}
      submitLabel={value ? 'Save Changes' : 'Add'}
      onCancel={onClose}
      onSubmit={submit}
      testId="value-dialog"
    >
      {value && value.usedBy > 0 ? (
        <FixedValue label="Name" value={value.name} hint={`Used by ${plural(value.usedBy, 'record')}, so its name can’t change yet.`} />
      ) : (
        <TextField {...bind('name')} label="Name" required />
      )}
      {isLevel && <TextField {...bind('label')} label="Called" required hint="Shown next to the level in forms, such as C4 · Restricted." />}
      <TextAreaField {...bind('description')} label="Description" rows={3} hint="When to use it, in one sentence." />
    </FormDialog>
  );
};

/** Asks what to do with a new order that isn't saved, before leaving the list. Save Order is focused first. */
const LeaveOrderDialog = ({ open, title, isBusy, onSave, onDiscard, onKeepEditing }) => {
  const saveButtonRef = useRef(null);
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onKeepEditing()}>
      <DialogContent
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          saveButtonRef.current?.focus();
        }}
        className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-6 sm:p-8 rounded-xl"
        data-testid="leave-order-dialog"
      >
        <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">Save the new order?</DialogTitle>
        <DialogDescription className="mt-2 text-base text-gray-600">
          Without saving, {title} stay in the order they were saved in.
        </DialogDescription>
        <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-3 mt-6 sm:mt-8">
          <Button variant="secondary" onClick={onDiscard} disabled={isBusy} className="sm:mr-auto" data-testid="leave-order-discard-button">
            Don&apos;t Save
          </Button>
          <Button variant="secondary" onClick={onKeepEditing} data-testid="leave-order-keep-button">
            Keep Editing
          </Button>
          <Button ref={saveButtonRef} onClick={onSave} disabled={isBusy} data-testid="leave-order-save-button">
            {isBusy ? 'Saving…' : 'Save Order'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

/** How long rows take to slide aside, and the dropped row to settle, in ms. None when motion is reduced. */
const slideTime = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180);

/**
 * Reorders rows by dragging a row's six-dot handle, or with the up and down arrow keys while the handle has focus.
 * While dragging, the row follows the pointer anywhere in the list and the others slide out of its way; nothing in
 * the page is rearranged until it is dropped, so a drag can cross any number of rows. Near the top or bottom of the
 * window the page scrolls. On drop the row settles into its gap and `onMove(ids, movedId)` is told the new order.
 * Nothing is saved here: `isChanged` says the order differs from the saved one, and `discard` puts the saved one back.
 * Once the page refreshes with a newly saved order, that order shows.
 */
const useDragOrder = (values, onMove) => {
  const savedKey = values.map(({ id }) => id).join(',');
  const [local, setLocal] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const active = useRef(false);

  const ids = local?.base === savedKey ? local.ids : values.map(({ id }) => id);
  const ordered = ids.map((id) => values.find((value) => value.id === id)).filter(Boolean);

  /** Puts `id` at `index` among the other rows. The others keep their order, so this works from any start. */
  const place = (id, index) => {
    const others = ids.filter((other) => other !== id);
    const next = [...others.slice(0, index), id, ...others.slice(index)];
    setLocal({ base: savedKey, ids: next });
    return next;
  };

  const onPointerDown = (event, id) => {
    if (event.button !== 0 || active.current) return;
    event.preventDefault();
    active.current = true;

    const rows = [...event.currentTarget.closest('tbody').querySelectorAll('tr[data-value-id]')];
    const from = rows.findIndex((row) => row.dataset.valueId === id);
    const dragged = rows[from];
    // Where every row was when the drag began. The rows scroll with the page, so offsets are measured in this frame.
    const boxes = rows.map((row) => row.getBoundingClientRect());
    const centreOf = (box) => box.top + box.height / 2;
    const gap = boxes[from].height;
    const minDy = boxes[0].top - boxes[from].top;
    const maxDy = boxes[boxes.length - 1].bottom - boxes[from].bottom;
    const startY = event.clientY;
    const startScroll = window.scrollY;
    const slide = slideTime();
    let pointerY = startY;
    let to = from;
    let frame;

    setDraggingId(id);
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
    rows.forEach((row) => {
      row.style.willChange = 'transform';
      row.style.transition = row === dragged ? 'none' : `transform ${slide}ms ease`;
    });
    dragged.style.position = 'relative';
    dragged.style.zIndex = '1';

    const layout = () => {
      const dy = Math.min(maxDy, Math.max(minDy, pointerY - startY + window.scrollY - startScroll));
      dragged.style.transform = `translateY(${dy}px)`;
      const centre = centreOf(boxes[from]) + dy;
      to = boxes.filter((box, i) => i !== from && centreOf(box) < centre).length;
      rows.forEach((row, i) => {
        if (i === from) return;
        const shift = i > from && i <= to ? -gap : i < from && i >= to ? gap : 0;
        row.style.transform = shift ? `translateY(${shift}px)` : '';
      });
    };

    // Each frame: scroll when the pointer is near the window's top or bottom edge, then place the rows. Moves place
    // them too, so the row keeps up with the pointer even when frames are slow.
    const tick = () => {
      const edge = 80;
      if (pointerY < edge) window.scrollBy(0, -Math.ceil((edge - pointerY) / 6));
      else if (pointerY > window.innerHeight - edge) window.scrollBy(0, Math.ceil((pointerY - window.innerHeight + edge) / 6));
      layout();
      frame = requestAnimationFrame(tick);
    };

    const move = (moveEvent) => {
      pointerY = moveEvent.clientY;
      layout();
    };

    const end = (endEvent) => {
      if (endEvent.type === 'pointercancel') {
        // The system took the pointer away: the row goes back where it was.
        to = from;
        rows.forEach((row, i) => i !== from && (row.style.transform = ''));
      } else {
        // Where the pointer was let go decides the gap, even if no frame ran since the last move.
        pointerY = endEvent.clientY;
        layout();
      }
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';

      // Settle the row into its gap, then put the rows in their new order for real.
      const settled = to > from ? boxes[to].bottom - boxes[from].bottom : to < from ? boxes[to].top - boxes[from].top : 0;
      dragged.style.transition = `transform ${slide}ms ease`;
      dragged.style.transform = `translateY(${settled}px)`;

      setTimeout(() => {
        let next = ids;
        flushSync(() => {
          setDraggingId(null);
          if (to !== from) next = place(id, to);
        });
        rows.forEach((row) => {
          row.style.transition = '';
          row.style.transform = '';
          row.style.willChange = '';
        });
        dragged.style.position = '';
        dragged.style.zIndex = '';
        active.current = false;
        if (to !== from) onMove(next, id);
      }, slide);
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    frame = requestAnimationFrame(tick);
  };

  const onKeyDown = (event, id) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const body = event.currentTarget.closest('tbody');
    const target = ids.indexOf(id) + step;
    if (target < 0 || target >= ids.length) return;
    onMove(place(id, target), id);
    // Moving the row can take focus off its handle; put it back.
    requestAnimationFrame(() => body.querySelector(`[data-reorder-handle="${id}"]`)?.focus());
  };

  return {
    ids,
    ordered,
    draggingId,
    onPointerDown,
    onKeyDown,
    isChanged: ids.join(',') !== savedKey,
    discard: () => setLocal(null),
  };
};

/** PRD 6.8: one list people pick from, in order, with how many records use each value (AD-5). */
const ListSection = ({ list, values, onSave, onReorder, onSetHidden, onDelete }) => {
  const info = LIST_INFO[list];
  const isLevel = list === 'confidentialityLevels';
  const { run, isBusy, message, setMessage } = useAdminAction();
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const visible = values.filter((value) => !value.hidden);

  const save = (input) =>
    run(() => onSave(input), () => (input.id ? `Saved ${input.name.trim()}.` : `Added ${input.name.trim()}.`), { showError: false });

  // Moving rows only changes the order on screen; Save Order keeps it. A move puts up no message, since the new order
  // shows, but screen readers still hear where the row went.
  const [announcement, setAnnouncement] = useState('');
  const [orderSaved, setOrderSaved] = useState(false);
  const drag = useDragOrder(values, (ids, movedId) => {
    const name = values.find((value) => value.id === movedId)?.name;
    setMessage(null);
    setOrderSaved(false);
    setAnnouncement(`Moved ${name} to position ${ids.indexOf(movedId) + 1} of ${ids.length}.`);
  });
  const saveOrder = async () => {
    setMessage(null);
    const result = await run(() => onReorder({ list, ids: drag.ids }), null);
    if (!result.error) {
      setOrderSaved(true);
      setAnnouncement('Order saved.');
    }
    return result;
  };
  const discardOrder = () => {
    drag.discard();
    setAnnouncement('Order changes discarded.');
  };

  // Leaving with a new order that isn't saved (a sidebar or menu link, or Back) asks first. While asking: { proceed }.
  const [leaving, setLeaving] = useState(null);
  useNavigationGuard(drag.isChanged, (proceed) => setLeaving({ proceed }));
  const saveAndLeave = async () => {
    const result = await saveOrder();
    const { proceed } = leaving;
    setLeaving(null);
    // If it couldn't be saved, stay: the error shows above the list.
    if (!result.error) proceed();
  };
  const leaveWithoutSaving = () => {
    const { proceed } = leaving;
    setLeaving(null);
    drag.discard();
    proceed();
  };

  const toggleHidden = (value) => {
    setMessage(null);
    run(
      () => onSetHidden({ list, id: value.id, hidden: !value.hidden }),
      () => (value.hidden ? `${value.name} is active again.` : `${value.name} is hidden. Records that use it still show it.`),
    );
  };

  const askDelete = (value) =>
    setConfirm({
      title: `Delete ${value.name}?`,
      description: 'Nothing uses it, so it can be deleted. This can’t be undone.',
      label: 'Delete',
      run: async () => {
        await run(() => onDelete({ list, id: value.id }), () => `Deleted ${value.name}.`);
        setConfirm(null);
      },
    });

  const hideHint = (value) => {
    if (value.hidden) return null;
    return visible.length === 1 ? 'The last value people can pick can’t be hidden' : null;
  };
  const deleteHint = (value) => {
    if (isLevel) return 'There are always four levels';
    if (value.usedBy > 0) return 'It is in use, so it can only be hidden';
    if (!value.hidden && visible.length === 1) return 'The last value people can pick can’t be deleted';
    return null;
  };

  return (
    <>
      <SectionHeader
        title={info.title}
        description={info.description}
        action={
          !isLevel && (
            <Button
              onClick={() => {
                setMessage(null);
                setEditing('new');
              }}
              data-testid="add-value-button"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
              Add
            </Button>
          )
        }
      />
      <ActionMessage message={message} />
      {isLevel && (
        <div className="mt-8">
          <Notice testId="levels-notice">
            Each level has a fixed badge color, so there are exactly four. You can change what each is called and when to use it.
            Adding a fifth needs a new badge color in the design system first.
          </Notice>
        </div>
      )}

      {!isLevel && (
        <>
          <p id="reorder-help" className="sr-only">
            Drag up or down to change the order forms offer it in, or press the up and down arrow keys. Then save the order.
          </p>
          <p className="sr-only" aria-live="polite" data-testid="reorder-announcement">
            {announcement}
          </p>
        </>
      )}
      <Table testId="values-table">
        <HeaderRow>
          {!isLevel && (
            <th className="w-14 px-2 py-4">
              <span className="sr-only">Order</span>
            </th>
          )}
          <th className={`${isLevel ? 'px-4 sm:px-6' : 'px-2 sm:px-4'} py-4`}>Name</th>
          <th className="hidden md:table-cell px-6 py-4">Used By</th>
          <th className="hidden sm:table-cell px-6 py-4">Status</th>
          <th className="px-2 py-4">
            <span className="sr-only">Actions</span>
          </th>
        </HeaderRow>
        <tbody className="divide-y divide-gray-100">
          {values.length === 0 && <EmptyRow columns={5}>Nothing in this list yet.</EmptyRow>}
          {drag.ordered.map((value) => (
            <tr
              key={value.id}
              data-value-id={value.id}
              className={`bg-white transition-colors ${drag.draggingId ? '' : 'hover:bg-gray-50'}`}
              data-testid={`value-${value.id}`}
            >
              {!isLevel && (
                <td className="pl-2 pr-0 py-2 align-top">
                  <button
                    type="button"
                    onPointerDown={(event) => drag.onPointerDown(event, value.id)}
                    onKeyDown={(event) => drag.onKeyDown(event, value.id)}
                    className={`p-3 rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-100 touch-none select-none transition-colors ${
                      drag.draggingId === value.id ? 'cursor-grabbing' : 'cursor-grab'
                    }`}
                    aria-label={`Reorder ${value.name}`}
                    aria-describedby="reorder-help"
                    title="Drag to reorder"
                    data-reorder-handle={value.id}
                    data-testid={`reorder-${value.id}`}
                  >
                    <GripVertical className="w-5 h-5" aria-hidden="true" />
                  </button>
                </td>
              )}
              <td className={`${isLevel ? 'px-4 sm:px-6' : 'px-2 sm:px-4'} py-4 align-top`}>
                <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                  {isLevel ? (
                    <>
                      <span className={`badge badge-c${value.name.slice(-1)}`}>{value.name}</span>
                      <span className="text-[#1A1A1A]">{value.label}</span>
                    </>
                  ) : (
                    <span className={value.hidden ? 'text-gray-500' : 'text-[#1A1A1A]'}>{value.name}</span>
                  )}
                </p>
                {value.description ? (
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">{value.description}</p>
                ) : (
                  <p className="mt-1 text-sm text-gray-500">No description</p>
                )}
                <p className="md:hidden mt-1 text-xs text-gray-500">{value.usedBy > 0 ? `Used by ${plural(value.usedBy, 'record')}` : 'Not used'}</p>
              </td>
              <td className="hidden md:table-cell px-6 py-4 align-top whitespace-nowrap">
                <UsedBy count={value.usedBy} />
              </td>
              <td className="hidden sm:table-cell px-6 py-4 align-top whitespace-nowrap">
                {value.hidden ? (
                  <Status icon={EyeOff}>Hidden</Status>
                ) : (
                  <Status icon={CircleCheck} tone="good">
                    Active
                  </Status>
                )}
              </td>
              <td className="px-2 py-2 align-top text-right whitespace-nowrap">
                <IconButton
                  icon={Pencil}
                  label={`Edit ${value.name}`}
                  onClick={() => {
                    setMessage(null);
                    setEditing(value);
                  }}
                  testId={`edit-value-${value.id}`}
                />
                <RowMenu
                  label={`More actions for ${value.name}`}
                  testId={`value-menu-${value.id}`}
                  actions={[
                    value.hidden
                      ? { id: 'show', label: 'Show', hint: 'Offer it again in forms', icon: Eye, onSelect: () => toggleHidden(value) }
                      : {
                          id: 'hide',
                          label: 'Hide',
                          hint: hideHint(value) ?? 'Stop offering it in forms',
                          icon: EyeOff,
                          disabled: Boolean(hideHint(value)),
                          onSelect: () => toggleHidden(value),
                        },
                    {
                      id: 'delete',
                      label: 'Delete',
                      hint: deleteHint(value) ?? 'Nothing uses it',
                      icon: Trash2,
                      disabled: Boolean(deleteHint(value)),
                      onSelect: () => askDelete(value),
                    },
                  ]}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {!isLevel && values.length > 1 && (
        // Stays at the bottom of the window while a long list scrolls, so Save is always in reach.
        <div
          className="sticky bottom-0 z-10 mt-6 flex items-center justify-between gap-3 py-4 bg-white border-t border-gray-200"
          data-testid="order-actions"
        >
          <Button variant="secondary" onClick={discardOrder} disabled={!drag.isChanged || isBusy} data-testid="discard-order-button">
            Discard Changes
          </Button>
          <Button onClick={saveOrder} disabled={!drag.isChanged || isBusy} data-testid="save-order-button">
            {isBusy && drag.isChanged ? (
              'Saving…'
            ) : orderSaved && !drag.isChanged ? (
              <>
                <Check className="w-5 h-5" aria-hidden="true" />
                Saved
              </>
            ) : (
              'Save Order'
            )}
          </Button>
        </div>
      )}

      {editing && (
        <ValueDialog
          key={editing === 'new' ? 'new' : editing.id}
          list={list}
          editing={editing}
          isBusy={isBusy}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog confirm={confirm} isBusy={isBusy} onCancel={() => setConfirm(null)} />
      <LeaveOrderDialog
        open={leaving !== null}
        title={info.title.toLowerCase()}
        isBusy={isBusy}
        onSave={saveAndLeave}
        onDiscard={leaveWithoutSaving}
        onKeepEditing={() => setLeaving(null)}
      />
    </>
  );
};

export default ListSection;
