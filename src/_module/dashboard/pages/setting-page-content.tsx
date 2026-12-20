"use client";

import ProfileSettingForm from "@/_module/settings/components/profile-setting-form";
import RepositoryList from "@/_module/settings/components/repositories-list";
import PageHeader from "@/components/custom/page-header";

export default function SettingPageContent() {
  return (
    <div className="w-full space-y-8 pb-8">
      <PageHeader
        title="Settings"
        description="Manage your account details and connected GitHub repositories."
      />

      <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-12">
        {/* Profile Details */}
        <div className="space-y-1.5 lg:col-span-4">
          <h2 className="text-base font-semibold tracking-tight">Profile details</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Update how your account appears across NeuralTrace and in review notification emails.
          </p>
        </div>

        <div className="lg:col-span-8">
          <ProfileSettingForm />
        </div>

        <div className="lg:col-span-12">
          <hr className="border-border" />
        </div>

        {/* Connected Integrations */}
        <div className="space-y-3 lg:col-span-4">
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold tracking-tight">Connected repositories</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Repositories listed here automatically receive AI reviews when pull requests are opened or updated.
            </p>
          </div>

          <dl className="divide-y border-t text-xs">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-muted-foreground">Sync status</dt>
              <dd className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Real-time
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-muted-foreground">Auto-review</dt>
              <dd className="font-medium text-foreground">Enabled</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-8">
          <RepositoryList />
        </div>
      </div>
    </div>
  );
}
