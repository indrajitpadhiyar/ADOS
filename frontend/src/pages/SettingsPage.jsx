import React from "react";
import DashboardLayout from "../components/layout/DashboardLayout";
import SettingsSection from "../components/sections/SettingsSection";
import SeoHead from "../components/common/SeoHead";

export default function SettingsPage({ user, onUpdateUser, onLogout }) {
  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <SeoHead
        title="Settings | ADOS"
        description="Manage ADOS workspace and profile settings."
        path="/settings"
        noindex
      />
      <SettingsSection user={user} onUpdateUser={onUpdateUser} />
    </DashboardLayout>
  );
}
