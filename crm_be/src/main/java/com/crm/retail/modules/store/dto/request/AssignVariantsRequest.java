package com.crm.retail.modules.store.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignVariantsRequest {

    @NotEmpty(message = "Items list cannot be empty")
    @Valid
    private List<AssignVariantItem> items;
}
