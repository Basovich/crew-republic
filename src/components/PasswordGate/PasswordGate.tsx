'use client';

import React, { useState, useTransition } from 'react';
import Image from 'next/image';
import { Heading } from '@/components/Heading';
import { Button } from '@/components/Button/Button';
import { verifyPasswordGateAction } from '@/lib/auth/passwordActions';
import styles from './PasswordGate.module.scss';

export function PasswordGate() {
  const [passwordInput, setPasswordInput] = useState('');
  const [hasError, setHasError] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) return;

    startTransition(async () => {
      try {
        const { success } = await verifyPasswordGateAction(passwordInput);
        if (success) {
          setHasError(false);
          if (
            window.location.pathname === '/unlock' ||
            window.location.pathname.endsWith('/unlock')
          ) {
            window.location.replace('/');
          } else {
            window.location.reload();
          }
        } else {
          setHasError(true);
        }
      } catch {
        setHasError(true);
      }
    });
  };

  return (
    <div
      className={styles.gateContainer}
      role="dialog"
      aria-modal="true"
      aria-label="Protected Access"
    >
      <div className={styles.card}>
        <div className={styles.logoWrapper}>
          <Image
            src="/images/Logo-Header.svg"
            alt="CREW Republic"
            width={157}
            height={146}
            priority
            className={styles.logoImage}
          />
        </div>

        <Heading level="h4" as="h1" className={styles.title}>
          PROTECTED ACCESS
        </Heading>

        <p className={styles.subtitle}>
          This website is currently private. Please enter the access password to continue.
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputWrapper}>
            <input
              type="password"
              placeholder="Enter access password"
              value={passwordInput}
              disabled={isPending}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                if (hasError) setHasError(false);
              }}
              autoFocus
              className={`${styles.input} ${hasError ? styles.inputError : ''}`}
            />
          </div>

          {hasError && (
            <p className={styles.errorMessage} role="alert">
              Incorrect password. Please try again.
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isPending}
            className={styles.submitButton}
          >
            ENTER
          </Button>
        </form>
      </div>
    </div>
  );
}
