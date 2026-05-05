package com.refolist.task.infrastructure.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskJpaRepository extends JpaRepository<TaskEntity, String> {
    List<TaskEntity> findAllByOrderByPosition();
}
