package com.refolist.task.domain;

import java.util.Objects;

/**
 * Value Object representing a task's priority level.
 */
public final class TaskPriority {

    private final PriorityLevel level;

    private TaskPriority(PriorityLevel level) {
        this.level = Objects.requireNonNull(level, "Priority level cannot be null");
    }

    public static TaskPriority of(PriorityLevel level) {
        return new TaskPriority(level);
    }

    public static TaskPriority low() {
        return new TaskPriority(PriorityLevel.LOW);
    }

    public static TaskPriority medium() {
        return new TaskPriority(PriorityLevel.MEDIUM);
    }

    public static TaskPriority high() {
        return new TaskPriority(PriorityLevel.HIGH);
    }

    public static TaskPriority urgent() {
        return new TaskPriority(PriorityLevel.URGENT);
    }

    public PriorityLevel getLevel() {
        return level;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof TaskPriority that)) return false;
        return level == that.level;
    }

    @Override
    public int hashCode() {
        return Objects.hash(level);
    }

    @Override
    public String toString() {
        return level.name();
    }

    public enum PriorityLevel {
        LOW, MEDIUM, HIGH, URGENT
    }
}

