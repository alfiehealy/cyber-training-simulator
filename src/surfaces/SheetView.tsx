import { FileXlsIcon, TableIcon } from '@phosphor-icons/react';
import type { SheetSurface } from '../content/types';
import { Markable } from './Markable';
import styles from './SheetView.module.css';
import { Window } from './Window';

export function SheetView({ surface }: { surface: SheetSurface }) {
  return (
    <Window icon={TableIcon} app="Spreadsheet">
      <p className={styles.file}>
        <FileXlsIcon size={18} aria-hidden="true" />
        <Markable segment={surface.file} />
      </p>
      {/* Focusable so that keyboard users can scroll it sideways on a narrow screen. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className={styles.scroll} role="group" aria-label="Spreadsheet contents" tabIndex={0}>
        <table className={styles.table}>
          <thead>
            <tr>
              {surface.columns.map((column) => (
                <th key={column.id} scope="col">
                  <Markable segment={column} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {surface.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, index) => (
                  <td key={index}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className={styles.more}>Showing the first {surface.rows.length} rows</p>
      </div>
      <ul className={styles.tabs} aria-label="Sheets in this file">
        {surface.tabs.map((tab) => (
          <li key={tab.id}>
            <Markable segment={tab} />
          </li>
        ))}
      </ul>
    </Window>
  );
}
