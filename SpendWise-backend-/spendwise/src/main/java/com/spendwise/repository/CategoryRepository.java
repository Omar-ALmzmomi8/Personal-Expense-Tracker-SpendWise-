package com.spendwise.repository;

import com.spendwise.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    /** Default categories + the user's own private categories. */
    @Query("select c from Category c where c.isDefault = true or c.user.id = :userId order by c.name")
    List<Category> findVisibleToUser(@Param("userId") Long userId);

    @Query("select c from Category c where c.isDefault = true order by c.name")
    List<Category> findDefaults();

    @Query("select case when count(c) > 0 then true else false end from Category c where c.isDefault = true and lower(c.name) = lower(:name)")
    boolean existsDefaultByName(@Param("name") String name);

    @Query("select case when count(c) > 0 then true else false end from Category c where c.user.id = :userId and lower(c.name) = lower(:name)")
    boolean existsUserCategoryByName(@Param("userId") Long userId, @Param("name") String name);
}
