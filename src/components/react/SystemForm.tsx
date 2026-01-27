import { actions } from 'astro:actions';
import { withState } from '@astrojs/react/actions';
import { useActionState, useEffect } from "react";
import { TextInput } from './TextInput';
import Button from './Button';

export function SystemForm({ onSuccess }) {
    const [state, action, isPending] = useActionState(
        withState(actions.systems.createSystem),
        { data: null, error: undefined }
    );

    useEffect(() => {
        console.log("State updated:", state);
        if (state?.data && onSuccess) {
            onSuccess(state.data);
        }
    }, [state, onSuccess]);

    const handleSubmit = (formData) => {
        action(formData);
    };

    return (
        <form action={handleSubmit} className="flex gap-2">
            <div className="flex-1">
                <TextInput
                    id="name"
                    name="name"
                    label="System Name"
                    placeholder="Enter system name"
                    error={state.error?.fieldErrors?.name}
                    maxLength={100}
                    required
                />
            </div>
            <div className="flex items-end py-2">
                <Button
                    type="submit"
                    label={isPending ? 'Creating...' : 'Create'}
                    disabled={isPending}
                    additionalClasses="btn-primary"
                />
            </div>
        </form>
    );
}
