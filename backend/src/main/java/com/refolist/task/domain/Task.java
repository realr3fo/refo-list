package com.refolist.task.domain;

import java.time.LocalDateTime;
import java.util.Objects;
import java.util.Optional;

/**
 * Entity - Task aggregate root.
 * Contains business logic for task management.
 */
public class Task {

    private final String id;
    private String title;
    private String description;
    private TaskStatus status;
    private TaskPriority priority;
    private String assigneeId;
    private LocalDateTime dueDate;
    private int position;
    private final LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Task(String id, String title, String description, TaskPriority priority, int position) {
        this.id = Objects.requireNonNull(id, "Task ID cannot be null");
        this.title = Objects.requireNonNull(title, "Title cannot be null");
        this.description = description;
        this.status = TaskStatus.todo();
        this.priority = Objects.requireNonNull(priority, "Priority cannot be null");
        this.position = position;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public void markInProgress() {
        this.status = TaskStatus.inProgress();
        this.updatedAt = LocalDateTime.now();
    }

    public void markDone() {
        this.status = TaskStatus.done();
        this.updatedAt = LocalDateTime.now();
    }

    public void assignTo(String assigneeId) {
        this.assigneeId = Objects.requireNonNull(assigneeId, "Assignee ID cannot be null");
        this.updatedAt = LocalDateTime.now();
    }

    public void unassign() {
        this.assigneeId = null;
        this.updatedAt = LocalDateTime.now();
    }

    public void updateTitle(String title) {
        this.title = Objects.requireNonNull(title, "Title cannot be null");
        this.updatedAt = LocalDateTime.now();
    }

    public void updateDescription(String description) {
        this.description = description;
        this.updatedAt = LocalDateTime.now();
    }

    public void updatePriority(TaskPriority priority) {
        this.priority = Objects.requireNonNull(priority, "Priority cannot be null");
        this.updatedAt = LocalDateTime.now();
    }

    public void setDueDate(LocalDateTime dueDate) {
        this.dueDate = dueDate;
        this.updatedAt = LocalDateTime.now();
    }

    public boolean isOverdue() {
        return Optional.ofNullable(dueDate)
                .map(due -> due.isBefore(LocalDateTime.now()) && !status.isCompleted())
                .orElse(false);
    }

    // Getters
    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public TaskStatus getStatus() { return status; }
    public TaskPriority getPriority() { return priority; }
    public Optional<String> getAssigneeId() { return Optional.ofNullable(assigneeId); }
    public Optional<LocalDateTime> getDueDate() { return Optional.ofNullable(dueDate); }
    public int getPosition() { return position; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    // For reconstruction from persistence
    public void setStatus(TaskStatus status) { this.status = status; }
    public void setAssigneeId(String assigneeId) { this.assigneeId = assigneeId; }
    public void setPosition(int position) { this.position = position; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
