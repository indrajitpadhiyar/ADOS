import React, { useState } from "react";
import DashboardLayout from "../components/layout/DashboardLayout";
import CampaignsSection from "../components/sections/CampaignsSection";
import SeoHead from "../components/common/SeoHead";

export default function CampaignsPage({ user, onLogout }) {
  const [dateRange, setDateRange] = useState("LAST_30_DAYS");
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <DashboardLayout
      user={user}
      onLogout={onLogout}
      dateRange={dateRange}
      onDateRangeChange={setDateRange}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <SeoHead
        title="Campaigns | ADOS"
        description="Inspect campaign performance metrics in ADOS."
        path="/campaigns"
        noindex
      />
      <CampaignsSection dateRange={dateRange} searchQuery={searchQuery} />
    </DashboardLayout>
  );
}
