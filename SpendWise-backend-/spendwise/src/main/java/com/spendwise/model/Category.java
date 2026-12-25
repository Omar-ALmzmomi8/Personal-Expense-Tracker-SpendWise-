package com.spendwise.model;

import jakarta.persistence.*;

/**
 * Table "categories": id, name, is_default, user_id.
 * Default categories (created by the admin) have user == null and are visible to everyone.
 * A user may also create private categories that only they can see.
 */
@Entity
@Table(name = "categories")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(name = "is_default", nullable = false)
    private boolean isDefault;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    protected Category() { }

    public Category(String name, boolean isDefault, User user) {
        this.name = name;
        this.isDefault = isDefault;
        this.user = user;
    }

    /** A user may use a category if it is a default one or one they own. */
    public boolean isVisibleTo(Long userId) {
        return isDefault || (user != null && user.getId().equals(userId));
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public boolean isDefault() { return isDefault; }
    public User getUser() { return user; }
}
