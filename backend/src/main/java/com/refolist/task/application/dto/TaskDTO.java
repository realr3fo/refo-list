package com.refolist.task.application.dto;

import java.time.LocalDateTime;

public record TaskDTO(
        String id,
        String title,
        String description,
        String status,
        String priority,
        String assigneeId,
        LocalDateTime dueDate,
        int position,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
