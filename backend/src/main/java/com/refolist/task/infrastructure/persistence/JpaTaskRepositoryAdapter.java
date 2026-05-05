package com.refolist.task.infrastructure.persistence;

import com.refolist.task.domain.Task;
import com.refolist.task.domain.TaskPriority;
import com.refolist.task.domain.TaskRepository;
import com.refolist.task.domain.TaskStatus;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class JpaTaskRepositoryAdapter implements TaskRepository {

    private final TaskJpaRepository jpaRepository;

    public JpaTaskRepositoryAdapter(TaskJpaRepository jpaRepository) {
        this.jpaRepository = jpaRepository;
    }

    @Override
    public Optional<Task> findById(String id) {
        return jpaRepository.findById(id).map(this::toDomain);
    }

    @Override
    public List<Task> findAll() {
        return jpaRepository.findAllByOrderByPosition().stream()
                .map(this::toDomain)
                .toList();
    }

    @Override
    public void save(Task task) {
        jpaRepository.save(toEntity(task));
    }

    @Override
    public void deleteById(String id) {
        jpaRepository.deleteById(id);
    }

    private Task toDomain(TaskEntity e) {
        Task task = new Task(e.getId(), e.getTitle(), e.getDescription(),
                TaskPriority.of(TaskPriority.PriorityLevel.valueOf(e.getPriority())), e.getPosition());
        task.setStatus(TaskStatus.of(TaskStatus.Status.valueOf(e.getStatus())));
        task.setAssigneeId(e.getAssigneeId());
        task.setUpdatedAt(e.getUpdatedAt());
        Optional.ofNullable(e.getDueDate()).ifPresent(task::setDueDate);
        return task;
    }

    private TaskEntity toEntity(Task task) {
        return new TaskEntity(
                task.getId(), task.getTitle(), task.getDescription(),
                task.getStatus().getStatus().name(), task.getPriority().getLevel().name(),
                task.getAssigneeId().orElse(null), task.getDueDate().orElse(null),
                task.getPosition(), task.getCreatedAt(), task.getUpdatedAt()
        );
    }
}
