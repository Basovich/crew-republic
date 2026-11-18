'use client';

import React, { useState, useEffect, useTransition } from 'react';
import Image from 'next/image';
import { Heading } from '@/components/Heading';
import { Button } from '@/components/Button/Button';
import {
  checkPasswordGateStatusAction,
  verifyPasswordGateAction,
} from '@/lib/auth/passwordActions';
import styles from './PasswordGate.module.scss';

interface PasswordGateProps {
  children: React.ReactNode;
}

export function PasswordGate({ children }: PasswordGateProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [hasError, setHasError] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let isMounted = true;

    checkPasswordGateStatusAction()
      .then(({ isAuthenticated: authed }) => {
        if (isMounted) {
          setIsAuthenticated(authed);
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsAuthenticated(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) return;

    startTransition(async () => {
      try {
        const { success } = await verifyPasswordGateAction(passwordInput);
        if (success) {
          setHasError(false);
          setIsAuthenticated(true);
        } else {
          setHasError(true);
        }
      } catch {
        setHasError(true);
      }
    });
  };

  // Prevent flash of content or gate while checking server-side httpOnly cookie
  if (isAuthenticated === null) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: '#000000',
          zIndex: 999999,
        }}
      />
    );
  }

  // Once authenticated, render normal website content
  if (isAuthenticated) {
    return <>{children}</>;
  }

  // Otherwise, lock everything and render the PasswordGate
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
