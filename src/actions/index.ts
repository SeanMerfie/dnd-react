import {campaigns} from './campaigns.ts';
import {sessions} from './sessions.ts';
import {systems} from './systems.ts';
import {tagsActions} from './tags.ts';
import { uploads } from './uploads.ts';
import { auth } from './auth.ts';

export const server = {
    campaigns,
    sessions,
    systems,
    tags: tagsActions,
    uploads,
    auth,
};