import React, { useState } from 'react';
import { MilkdownProvider, useEditor, Milkdown } from '@milkdown/react';
import { Crepe } from '@milkdown/crepe';
import { listener, listenerCtx } from '@milkdown/plugin-listener';
import { commonmark } from '@milkdown/kit/preset/commonmark'
import { gfm } from '@milkdown/kit/preset/gfm'
import {
  imageBlockComponent,
  imageBlockConfig,
} from '@milkdown/components/image-block'
import { upload, uploadConfig, type Uploader } from '@milkdown/kit/plugin/upload'
import type { Node } from '@milkdown/kit/prose/model'
import { ProsemirrorAdapterProvider } from "@prosemirror-adapter/react";
import { usePluginViewFactory } from '@prosemirror-adapter/react';
import { slash, SlashView } from './SlashMenu';
import { uploadImage } from 'src/utils/upload';

interface EditorProps {
  name: string;
  defaultValue?: string;
}

const uploader: Uploader = async (files, schema) => {
    const images: File[] = []

    for (let i = 0; i < files.length; i++) {
        const file = files.item(i)
        if (!file) {
        continue
        }

        // You can handle whatever the file type you want, we handle image here.
        if (!file.type.includes('image')) {
        continue
        }

        images.push(file)
    }

    const nodes: Node[] = await Promise.all(
    images.map(async (image) => {
      const src = await uploadImage(image)
      const alt = image.name
      return schema.nodes.image.createAndFill({
        src,
        alt,
      }) as Node
    })
  )

  return nodes
}

const CrepeEditor: React.FC<EditorProps> =  ({ name, defaultValue }) => {
    const [markdown, setMarkdown] = useState(defaultValue);
    const pluginViewFactory = usePluginViewFactory();

    useEditor((root) => {
        const crepe = new Crepe({ 
            root, 
            defaultValue: defaultValue 
        });
        
        crepe.editor
        .config((ctx) => {
            ctx.update(imageBlockConfig.key, (defaultConfig) => ({
                ...defaultConfig,
                onUpload: async (file: File) => {
                    const src = await uploadImage(file);
                    return src;
                },
            }));
            ctx.update(uploadConfig.key, (prev) => ({
                ...prev,
                uploader,
            }));
             ctx.set(slash.key, {
                view: pluginViewFactory({
                    component: SlashView,
                })
            });
            const listenerPlugin = ctx.get(listenerCtx);
            listenerPlugin.markdownUpdated((ctx, markdown, prevMarkdown) => {
               setMarkdown(markdown);
            });
        })
        .use(listener)
        .use(imageBlockComponent)
        .use(upload)
        .use(slash)
        .use(commonmark)
        .use(gfm)
        .create();

        return crepe;
    }, []);

  return (
    <>
        <input type="hidden" name={name} value={markdown} />
        <Milkdown />
    </>
  )
};

export const MilkdownEditor: React.FC<EditorProps> = ({ name, defaultValue }) => {
  return (
    <MilkdownProvider>
        <ProsemirrorAdapterProvider>
            <CrepeEditor name={name} defaultValue={defaultValue} />
        </ProsemirrorAdapterProvider>
    </MilkdownProvider>
  );
};