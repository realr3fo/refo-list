package com.refolist.task.application.dto;

import java.time.LocalDateTime;

public record UpdateTaskRequest(
        String title,
        String description,
        String status,
        String priority,
        String assigneeId,
        LocalDateTime dueDate
) {}

