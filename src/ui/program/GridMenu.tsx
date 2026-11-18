// The grid's right-click menu, on a card. Headings open nothing since
// 2026-11-16 (Sadeleşme K7): their bulk pins and the temporary view are gone.
// What it reads about its target is `describeMenu` in pure/program; this file
// only draws it and hands each choice back to Program.

import * as ContextMenu from '@radix-ui/react-context-menu';
import { BookOpenCheck, CopyPlus, Move, Pencil, Pin, PinOff, Trash2 } from 'lucide-react';
import type { Id } from '../../leaf/model';
import type { InspectKind } from '../../pure/entities';
import type { MenuFacts } from '../../pure/program';
import { useT } from '../common';
import { KIND_ICON } from './steps';

interface Props {
  facts: MenuFacts;
  /** The solver is rewriting the grid: the view-changing items wait. */
  running: boolean;
  /** Where the menu and its submenus are portalled. */
  container: HTMLElement | null;
  cellRemove: (rowId: string, day: number, hour: number) => void;
  /** Pick the block up and move it with the arrow keys (drag.ts `startKeys`). */
  cellPick: (rowId: string, day: number, hour: number) => void;
  editLesson: (lessonId: Id) => void;
  inspect: (kind: InspectKind, id: string) => void;
  togglePin: () => void;
  /** The click menu of an empty hour (B5): make it question solving, or take it away. */
  studySet: (rowId: string, day: number, hour: number, on: boolean) => void;
  /** The same hour of that teacher on every day it can go (B6). */
  studyEveryDay: (rowId: string, hour: number) => void;
}

export default function GridMenu({
  facts,
  running,
  container,
  cellRemove,
  cellPick,
  editLesson,
  inspect,
  togglePin,
  studySet,
  studyEveryDay,
}: Props) {
  const t = useT();
  const { at: menuAt, pinned: menuPinned, lessonId: menuLessonId, lesson: menuLesson } = facts;

  return (
    <ContextMenu.Portal container={container}>
      <ContextMenu.Content className="menu" collisionPadding={8}>
        {/* A click on an empty hour of a teacher's row (B5): nothing is
            added until an item is chosen, so it cannot happen by accident. */}
        {menuAt !== null && facts.slot !== null && (
          <ContextMenu.Item
            className="menu-item"
            disabled={running}
            onSelect={() => studySet(menuAt.rowId, menuAt.day, menuAt.hour, facts.slot === 'free')}
          >
            {facts.slot === 'free' ? (
              <BookOpenCheck size={15} aria-hidden="true" />
            ) : (
              <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
            )}
            {facts.slot === 'free' ? t('Soru çözüm saati') : t('Kaldır')}
          </ContextMenu.Item>
        )}
        {/* B6: the same, on every day this hour can take one. Absent when
            only the clicked day could: then it is the item above. */}
        {menuAt !== null && facts.everyDay && (
          <ContextMenu.Item
            className="menu-item"
            disabled={running}
            onSelect={() => studyEveryDay(menuAt.rowId, menuAt.hour)}
          >
            <CopyPlus size={15} aria-hidden="true" />
            {t('Her gün bu saat')}
          </ContextMenu.Item>
        )}
        {menuAt !== null && facts.slot === null && (
          <>
            {/* THE FIRST ITEM since 2026-11-16: a hand placement pins itself
                now, and the one thing a hand wants next to a placed lesson
                is to lift that pin to move it again, or to pin one the run
                put there. The title says what the pin does, in the words
                the strip's button uses. */}
            <ContextMenu.Item
              className="menu-item"
              title={
                menuPinned
                  ? t(
                      'Dersi yerinden oynatılabilir yapar: Kalanı diz ya da Yeniden yap taşıyabilir.',
                    )
                  : t('Dersi bulunduğu yerde tutar: Kalanı diz ve Yeniden yap ona dokunmaz.')
              }
              onSelect={togglePin}
            >
              {menuPinned ? (
                <PinOff size={15} aria-hidden="true" />
              ) : (
                <Pin size={15} aria-hidden="true" />
              )}
              {menuPinned ? t('Sabitlemeyi kaldır') : t('Sabitle')}
            </ContextMenu.Item>
            <ContextMenu.Separator className="menu-sep" />
            {/* The keyboard's way to move a block (KS8): the same pick-up a
                drag makes, walked with the arrows. Started on the next task,
                once the menu has closed; Radix may still be handing focus back, so
                a cancel finds the card by its cell (Program.tsx onCancel). */}
            {/* A pinned card has no "Taşı": the item above it is the way (it lifts
                the pin), and a dimmed copy only asked why. */}
            {!menuPinned && (
              <ContextMenu.Item
                className="menu-item"
                disabled={running}
                onSelect={() => {
                  const { rowId, day, hour } = menuAt;
                  setTimeout(() => cellPick(rowId, day, hour), 0);
                }}
              >
                <Move size={15} strokeWidth={2} aria-hidden="true" />
                {t('Taşı')}
              </ContextMenu.Item>
            )}
            <ContextMenu.Item
              className="menu-item"
              disabled={menuPinned}
              onSelect={() => cellRemove(menuAt.rowId, menuAt.day, menuAt.hour)}
            >
              <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
              {t('Havuza kaldır')}
              {menuPinned && <span className="menu-why">{t('sabitlenmiş')}</span>}
            </ContextMenu.Item>
            <ContextMenu.Item
              className="menu-item"
              disabled={menuLessonId === undefined}
              onSelect={() => menuLessonId !== undefined && editLesson(menuLessonId)}
            >
              <Pencil size={15} strokeWidth={2} aria-hidden="true" />
              {t('Dersi düzenle')}
            </ContextMenu.Item>
            {/* THE TWO ENDS OF THE LESSON, and this is the only way to
                reach the one the grid is NOT drawn along: the row head
                opens the axis you are looking at, and finding the other
                meant switching view and hunting for a name.
                ("dersi düzenle ve öğretmeni düzenleme ve sınıfı
                 düzenlemede her şeyi düzenleyebilelim") */}
            <ContextMenu.Item
              className="menu-item"
              disabled={menuLesson === undefined}
              onSelect={() => menuLesson !== undefined && inspect('teacher', menuLesson.teacherId)}
            >
              {KIND_ICON.teacher}
              {t('Öğretmeni düzenle')}
            </ContextMenu.Item>
            <ContextMenu.Item
              className="menu-item"
              disabled={menuLesson === undefined}
              onSelect={() => menuLesson !== undefined && inspect('class', menuLesson.classId)}
            >
              {KIND_ICON.class}
              {t('Sınıfı düzenle')}
            </ContextMenu.Item>
          </>
        )}
      </ContextMenu.Content>
    </ContextMenu.Portal>
  );
}
