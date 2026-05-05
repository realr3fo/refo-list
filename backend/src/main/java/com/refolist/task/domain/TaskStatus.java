package com.refolist.task.domain;

import java.util.Objects;

/**
 * Value Object representing a task's status.
 */
public final class TaskStatus {

    private final Status status;

    private TaskStatus(Status status) {
        this.status = Objects.requireNonNull(status, "Status cannot be null");
    }

    public static TaskStatus of(Status status) {
        return new TaskStatus(status);
    }

    public static TaskStatus todo() {
        return new TaskStatus(Status.TODO);
    }

    public static TaskStatus inProgress() {
        return new TaskStatus(Status.IN_PROGRESS);
    }

    public static TaskStatus done() {
        return new TaskStatus(Status.DONE);
    }

    public Status getStatus() {
        return status;
    }

    public boolean isCompleted() {
        return status == Status.DONE;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof TaskStatus that)) return false;
        return status == that.status;
    }

    @Override
    public int hashCode() {
        return Objects.hash(status);
    }

    @Override
    public String toString() {
        return status.name();
    }

    public enum Status {
        TODO, IN_PROGRESS, DONE
    }
}

