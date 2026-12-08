import React from 'react';
import { Heading } from '@/components/Heading';
import styles from './PrivacyContent.module.scss';

export interface PrivacyLinkNode {
  type: 'link';
  href: string;
  label: string;
}

export interface PrivacyBrNode {
  type: 'br';
}

export type PrivacyInlineNode = string | PrivacyLinkNode | PrivacyBrNode;

export interface PrivacyParagraphBlock {
  type: 'p';
  lead?: string;
  content: PrivacyInlineNode[];
}

export interface PrivacySubheadingBlock {
  type: 'h3';
  text: string;
}

export interface PrivacyListBlock {
  type: 'ul';
  items: string[];
}

export type PrivacyBlock =
  | PrivacyParagraphBlock
  | PrivacySubheadingBlock
  | PrivacyListBlock;

export interface PrivacySection {
  id: string;
  title: string;
  blocks: PrivacyBlock[];
}

export interface PrivacyContentData {
  heading: string;
  intro?: PrivacyBlock[];
  date?: string;
  sections: PrivacySection[];
}

interface PrivacyContentProps {
  data: PrivacyContentData;
  headingId?: string;
}

function renderInlineNodes(nodes: PrivacyInlineNode[]) {
  return nodes.map((node, idx) => {
    if (typeof node === 'string') {
      return <React.Fragment key={`txt-${idx}`}>{node}</React.Fragment>;
    }
    if (node.type === 'br') {
      return <br key={`br-${idx}`} />;
    }
    if (node.href.startsWith('mailto:') || node.href.startsWith('tel:')) {
      return (
        <a key={`lnk-${idx}`} href={node.href}>
          {node.label}
        </a>
      );
    }
    return (
      <a
        key={`lnk-${idx}`}
        href={node.href}
        target="_blank"
        rel="nofollow noopener noreferrer"
      >
        {node.label}
      </a>
    );
  });
}

function renderBlocks(blocks: PrivacyBlock[], keyPrefix: string) {
  return blocks.map((block, bIdx) => {
    if (block.type === 'ul') {
      return (
        <ul key={`${keyPrefix}-ul-${bIdx}`} className={styles.bulletList}>
          {block.items.map((item, iIdx) => (
            <li
              key={`${keyPrefix}-li-${bIdx}-${iIdx}`}
              className={styles.bulletItem}
            >
              {item}
            </li>
          ))}
        </ul>
      );
    }

    if (block.type === 'h3') {
      return (
        <Heading
          key={`${keyPrefix}-h3-${bIdx}`}
          level="tagline"
          as="h3"
          className={styles.subHeading}
        >
          {block.text}
        </Heading>
      );
    }

    const hasContent = block.content.length > 0;

    return (
      <p key={`${keyPrefix}-p-${bIdx}`} className={styles.paragraph}>
        {block.lead && (
          <>
            <b className={styles.leadBold}>{block.lead}</b>
            {hasContent ? '\u00A0' : null}
          </>
        )}
        {hasContent ? renderInlineNodes(block.content) : null}
      </p>
    );
  });
}

export function PrivacyContent({
  data,
  headingId = 'privacy-heading',
}: PrivacyContentProps) {
  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <div className={styles.container}>
        <Heading id={headingId} level="h2" as="h2">
          {data.heading}
        </Heading>

        {data.intro && data.intro.length > 0 && (
          <div className={styles.introBlock}>
            {renderBlocks(data.intro, 'privacy-intro')}
          </div>
        )}

        <div className={styles.sectionsList}>
          {data.sections.map((sec) => (
            <article key={sec.id} className={styles.sectionBlock}>
              <Heading id={sec.id} level="h5" as="h2">
                {sec.title}
              </Heading>

              <div className={styles.sectionBody}>
                {renderBlocks(sec.blocks, sec.id)}
              </div>
            </article>
          ))}
        </div>

        {data.date && (
          <div className={styles.dateBlock}>
            <span>{data.date}</span>
          </div>
        )}
      </div>
    </section>
  );
}
