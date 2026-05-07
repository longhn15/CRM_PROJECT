package com.crm.retail.common.service;

import java.util.concurrent.TimeUnit;

public interface RedisService {
    void set(String key, Object value);
    void setEx(String key, Object value, long timeout, TimeUnit unit);
    String get(String key);
    void delete(String key);
    Long increment(String key);
    Boolean expire(String key, long timeout, TimeUnit unit);
    boolean hasKey(String key);
    Long getExpire(String key, TimeUnit unit);
}
