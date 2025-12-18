'use client';

import {PromptInput} from "@/client/components/PromptInput";

export function Main() {
    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-4xl mx-auto mb-8">
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                    LLM Records Generator
                </h1>
                <p className="text-gray-600">
                    Submit a prompt to generate structured records using AI. Edit and manage your records below.
                </p>
            </div>

            <div className="space-y-8">
                <PromptInput initialPrompt={""} />
            </div>
        </div>
    );
}
