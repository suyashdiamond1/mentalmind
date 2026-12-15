'use client';

import { useId, useRef } from 'react';
import {
  LifebuoyIcon,
  XMarkIcon,
  PhoneIcon,
  ChatBubbleOvalLeftIcon,
} from '@heroicons/react/24/outline';
import styles from './navigation.module.css';

export function EmergencyHelp({ inline = false }: { inline?: boolean }) {
  const modal = useRef<HTMLDialogElement>(null);
  const title = useId();
  return (
    <>
      <button
        type="button"
        className={inline ? styles.help : 'mm-button mm-secondary'}
        aria-label="Urgent help"
        aria-haspopup="dialog"
        onClick={() => modal.current?.showModal()}
      >
        <LifebuoyIcon aria-hidden="true" className="size-[19px] shrink-0" />
        <span>Urgent help</span>
      </button>
      <dialog
        aria-labelledby={title}
        className={styles.dialog}
        ref={modal}
        onClick={(event) => {
          if (event.target === event.currentTarget) modal.current?.close();
        }}
      >
        <div>
          <button type="button" aria-label="Close help" onClick={() => modal.current?.close()}>
            <XMarkIcon className="size-5" />
          </button>
          <p className="mm-eyebrow">Urgent help</p>
          <h2 id={title}>Talk to someone now</h2>
          <p>If you’re in immediate danger, call your local emergency services.</p>
          <h3>India</h3>
          <a href="tel:+9114416?oai_link_source=model_response_hotline">
            <PhoneIcon />
            Tele MANAS <strong>14416</strong>
          </a>
          <h3>United States</h3>
          <a href="tel:988">
            <PhoneIcon />
            Crisis support <strong>988</strong>
          </a>
          <a href="sms:741741">
            <ChatBubbleOvalLeftIcon />
            Text HOME to <strong>741741</strong>
          </a>
          <a href="tel:911">
            <PhoneIcon />
            Emergency services <strong>911</strong>
          </a>
        </div>
      </dialog>
    </>
  );
}
