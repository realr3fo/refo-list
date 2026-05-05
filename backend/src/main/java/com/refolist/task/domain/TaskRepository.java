package com.refolist.task.domain;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Task aggregate (Domain layer).
 * Implementation lives in the infrastructure layer.
 */
public interface TaskRepository {

    Optional<Task> findById(String id);

    List<Task> findAll();

    void save(Task task);

    void deleteById(String id);
}
