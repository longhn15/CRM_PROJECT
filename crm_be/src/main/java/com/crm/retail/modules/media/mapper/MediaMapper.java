package com.crm.retail.modules.media.mapper;

import com.crm.retail.modules.media.dto.response.MediaResponse;
import com.crm.retail.modules.media.entity.Media;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface MediaMapper {
    MediaResponse toResponse(Media media);
}
