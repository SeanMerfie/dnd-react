import { editorViewCtx } from "@milkdown/kit/core"
import { Ctx } from "@milkdown/kit/ctx"
import { slashFactory, SlashProvider } from "@milkdown/kit/plugin/slash"
import { createCodeBlockCommand } from "@milkdown/kit/preset/commonmark"
import { useInstance } from '@milkdown/react'
import { callCommand } from "@milkdown/kit/utils"
import { usePluginViewContext } from "@prosemirror-adapter/react"
import React, { useCallback, useEffect, useRef, useState} from "react"
import type { EditorState } from "@tiptap/pm/state"
import type { EditorView } from "@tiptap/pm/view"
import { set } from "astro:schema"


const SUGGESTIONS = [
    { name: 'Google', url: 'https://www.google.com' },
    { name: 'GitHub', url: 'https://www.github.com' },
    { name: 'Milkdown', url: 'https://milkdown.dev' },
    { name: 'React', url: 'https://react.dev' },
    { name: 'Tailwind CSS', url: 'https://tailwindcss.com' },
    { name: 'MDN Web Docs', url: 'https://developer.mozilla.org' },
    { name: 'Stack Overflow', url: 'https://stackoverflow.com' },
    { name: 'TypeScript', url: 'https://www.typescriptlang.org' },
    { name: 'ProseMirror', url: 'https://prosemirror.net' },
    { name: 'Vercel', url: 'https://vercel.com' },
];

export const slash = slashFactory('Commands');

export const SlashView = () => {
    const MAX_LOOKBACK = 80
    const searchingRef = useRef(false);
    const [filter, setFilter] = useState('');
    const ref = useRef<HTMLDivElement>(null)

    const slashProvider = useRef<SlashProvider>(null)
    const { view, prevState } = usePluginViewContext()
    
    const [loading, get] = useInstance()
    const action = useCallback((fn: (ctx: Ctx) => void) => {
        if (loading) return;
        get().action(fn)
    }, [loading])

    useEffect(() => {
        const div = ref.current
        if (loading || !div) {
            return;
        }
        view.dom.addEventListener('keyup', (e) => {
            if (e.key === 'Escape' && searchingRef.current) {
                e.preventDefault(); 
                e.stopPropagation();
                slashProvider.current?.hide()
                setFilter('');
                searchingRef.current = false;
            }
        })
        slashProvider.current = new SlashProvider({
            content: div,
            shouldShow,
        })

        return () => {
            slashProvider.current?.destroy()
        }
    }, [loading])

    useEffect(() => {
        slashProvider.current?.update(view, prevState)
    })

    const shouldShow = useCallback((view: EditorView) => {
        const { from } = view.state.selection;
        const lastChar = from > 0 ? view.state.doc.textBetween(from - 1, from, '\n') : '';
        if(lastChar === '@' && !searchingRef.current) {
            searchingRef.current = true;
            setFilter('');
            return true;
        }
        const lookFrom = Math.max(0, from - MAX_LOOKBACK);
        const searchText = view.state.doc.textBetween(lookFrom, from, '\n');
        const match = /@([^@\n]*)$/.exec(searchText);
        
        if (match && searchingRef.current) {
            setFilter(match[1] || '');
            return true;
        }

        searchingRef.current = false;
        return false;
    }, []);

    const filteredLinks = SUGGESTIONS.filter(item => 
        item.name.toLowerCase().includes(filter.toLowerCase())
    );

    const insertLink = (name: string, url: string) => {
        action((ctx) => {
            const view = ctx.get(editorViewCtx);
            const { dispatch, state } = view;
            const { tr, selection } = state;
            const { from } = selection;
            const deleteFrom = from - (filter.length + 1);

            const transaction = tr.insertText(`[${name}](${url}) `, deleteFrom, from);
            dispatch(transaction);

            // Use requestAnimationFrame to wait for the next paint
            requestAnimationFrame(() => {
                view.focus();
            });
        })
    }

    return (
        <div 
            ref={ref} 
            className="absolute z-50 min-w-50 bg-white border border-slate-200 rounded-lg shadow-xl p-1 flex flex-col gap-1 data-[show='false']:hidden"
        >
            {filteredLinks.length > 0 ? (
                filteredLinks.map((link) => (
                    <button
                        key={link.url}
                        className="flex flex-col text-left px-3 py-2 rounded hover:bg-slate-100 transition-colors"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            insertLink(link.name, link.url);
                        }}
                    >
                        <span className="font-medium text-slate-900">{link.name}</span>
                        <span className="text-xs text-slate-400 truncate max-w-45">{link.url}</span>
                    </button>
                ))
            ) : (
                <div className="px-3 py-2 text-slate-400 text-sm">No links found...</div>
            )}
        </div>
    )
}
