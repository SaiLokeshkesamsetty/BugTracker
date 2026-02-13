package com.bugtracker.dto;

import lombok.Data;
import java.util.Map;

@Data
public class DashboardMetrics {
    private long totalBugs;
    private long openBugs;
    private long closedBugs;
    private long reopenedBugs;
    private long resolvedBugs;
    private long inProgressBugs;

    private Map<String, Long> bugsBySeverity;
    private Map<String, Long> bugsByPriority;
    // private Map<String, Long> bugsByDeveloper; // Can add later
}
