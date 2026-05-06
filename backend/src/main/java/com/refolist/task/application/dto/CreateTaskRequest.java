package com.refolist.task.application.dto;

import java.time.LocalDateTime;

public record CreateTaskRequest(
        String title,
        String description,
        String priority,
        String status,
        String assigneeId,
        LocalDateTime dueDate
) {}
