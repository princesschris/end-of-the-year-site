import { useState } from 'react';
import { Check, MessageCircle, Send } from 'lucide-react';
import { buildInvite, copyText } from '../../lib/invite';
import s from './admin.module.css';

// recipient = { name, code }
export default function InviteActions({ recipient, template, link }) {
  const [copied, setCopied] = useState(false);
  const blocked = !link;
  const message = buildInvite(template, recipient, link);

  async function copy() {
    if (await copyText(message)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  const hint = 'Add your site address under "Invitation message" first';

  return (
    <span className={s.inviteActions}>
      <button
        type="button"
        className={`${s.btn} ${s.btnGhost} ${s.btnSm}`}
        onClick={copy}
        disabled={blocked}
        title={blocked ? hint : 'Copy the invitation message'}
      >
        {copied ? <Check size={14} /> : <Send size={14} />}
        {copied ? 'Copied' : 'Copy invite'}
      </button>

      {blocked ? (
        <button type="button" className={s.iconBtn} disabled aria-label={`WhatsApp. ${hint}`} title={hint}>
          <MessageCircle size={14} />
        </button>
      ) : (
        <a
          className={s.iconBtn}
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
          aria-label={`Send ${recipient.name} the invitation on WhatsApp`}
          title="Send on WhatsApp"
        >
          <MessageCircle size={14} />
        </a>
      )}
    </span>
  );
}