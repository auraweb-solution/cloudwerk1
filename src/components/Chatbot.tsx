import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { answerQuestion, BOT_SUGGESTIONS, type BotLink } from '@/lib/chatbot-knowledge';

interface Message {
  id: number;
  from: 'bot' | 'user';
  text: string;
  links?: BotLink[];
}

const GREETING: Message = {
  id: 0,
  from: 'bot',
  text: 'Hallo! Ich bin der Cloudwerk365-Assistent. Fragen Sie mich zu Preisen, Datenschutz, White-Label oder dem PIN-Login.'
};

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, open]);

  function ask(text: string) {
    const question = text.trim();
    if (!question || typing) return;
    setMessages((m) => [...m, { id: idRef.current++, from: 'user', text: question }]);
    setInput('');
    setTyping(true);
    const reply = answerQuestion(question);
    setTimeout(
      () => {
        setMessages((m) => [...m, { id: idRef.current++, from: 'bot', text: reply.text, links: reply.links }]);
        setTyping(false);
      },
      650 + Math.random() * 500
    );
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  return (
    <>
			{open ?
      <div data-ev-id="ev_5f5b68e828" className="slide-up-in fixed right-3 bottom-24 z-40 flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-xl border border-border bg-white shadow-2xl shadow-black/25 sm:right-5">
					<div data-ev-id="ev_feb828becd" className="flex items-center gap-3 bg-[#07131a] px-5 py-4 text-white">
						<span data-ev-id="ev_d1e5022ebc" className="grid size-9 place-items-center rounded-md bg-accent text-accent-foreground">
							<Bot className="size-5" />
						</span>
						<div data-ev-id="ev_4e6fa35849" className="flex-1">
							<p data-ev-id="ev_8944e600b8" className="font-display text-sm font-bold">Cloudwerk365-Assistent</p>
							<p data-ev-id="ev_5015f4e282" className="flex items-center gap-1.5 text-xs text-white/60">
								<span data-ev-id="ev_4774815cf6" className="size-1.5 rounded-full bg-accent" /> Antwortet sofort · keine Datenübertragung
							</p>
						</div>
						<button data-ev-id="ev_f4208ddeb3" type="button" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-md text-white/70 hover:bg-white/10 hover:text-white" aria-label="Chat schließen">
							<X className="size-4" />
						</button>
					</div>

					<div data-ev-id="ev_bd53fdecf3" ref={listRef} className="flex flex-1 flex-col gap-3 overflow-y-auto bg-muted p-4" aria-live="polite">
						{messages.map((m) =>
          <div data-ev-id="ev_2268d4f81e" key={m.id} className={`slide-up-in flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
								<div data-ev-id="ev_5a7eebe643" className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${m.from === 'user' ? 'bg-primary text-primary-foreground' : 'border border-border bg-white text-[#07131a]'}`}>
									<p data-ev-id="ev_0cb8e1233b">{m.text}</p>
									{m.links?.length ?
              <div data-ev-id="ev_b9e6a98db6" className="mt-2.5 flex flex-wrap gap-2">
											{m.links.map((l) =>
                <a data-ev-id="ev_5f2ec84c89" key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground hover:brightness-95">
													{l.label}
												</a>
                )}
										</div> :
              null}
								</div>
							</div>
          )}
						{typing ?
          <div data-ev-id="ev_3dfaf5cdcc" className="flex w-fit items-center gap-1 rounded-lg border border-border bg-white px-4 py-3" aria-label="Assistent schreibt">
								<span data-ev-id="ev_44cdfc2941" className="typing-dot size-1.5 rounded-full bg-muted-foreground" />
								<span data-ev-id="ev_723467122b" className="typing-dot size-1.5 rounded-full bg-muted-foreground" />
								<span data-ev-id="ev_ccf204e1c8" className="typing-dot size-1.5 rounded-full bg-muted-foreground" />
							</div> :
          null}
						{messages.length <= 2 && !typing ?
          <div data-ev-id="ev_cd6a5ea74b" className="mt-1 flex flex-wrap gap-2">
								{BOT_SUGGESTIONS.map((s) =>
            <button data-ev-id="ev_fed435b02a" key={s} type="button" onClick={() => ask(s)} className="rounded-md border border-primary/25 bg-white px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary hover:text-primary-foreground">
										{s}
									</button>
            )}
							</div> :
          null}
					</div>

					<form data-ev-id="ev_376d8c7c35" onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-border p-3">
						<input data-ev-id="ev_2ed511061f" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ihre Frage …" className="h-11 flex-1 rounded-md bg-muted px-3.5 text-sm outline-none focus:ring-2 focus:ring-ring/30" aria-label="Nachricht eingeben" maxLength={300} />
						<button data-ev-id="ev_af52dc1f27" type="submit" disabled={!input.trim() || typing} className="grid size-11 place-items-center rounded-md bg-primary text-primary-foreground transition hover:brightness-110 disabled:opacity-40" aria-label="Senden">
							<Send className="size-4" />
						</button>
					</form>
				</div> :
      null}

			<button data-ev-id="ev_fd79cf04c1"
      type="button"
      onClick={() => setOpen((o) => !o)}
      className="fixed right-3 bottom-5 z-40 grid size-14 place-items-center rounded-full bg-accent text-accent-foreground shadow-xl shadow-black/25 transition hover:scale-105 sm:right-5"
      aria-label={open ? 'Chat schließen' : 'Chat öffnen'}>
        
				{open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
			</button>
		</>);

}