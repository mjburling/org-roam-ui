import React, { ReactNode } from 'react'
import { Box, Flex, Icon } from '@chakra-ui/react'
import { GoInfo, GoLightBulb, GoComment, GoAlert, GoStop } from 'react-icons/go'
import { AlertType } from '../../util/quoteAlerts'

const alerts = {
  NOTE: { label: 'Note', color: 'blue.500', icon: GoInfo },
  TIP: { label: 'Tip', color: 'green.500', icon: GoLightBulb },
  IMPORTANT: { label: 'Important', color: 'purple.500', icon: GoComment },
  WARNING: { label: 'Warning', color: 'yellow.500', icon: GoAlert },
  CAUTION: { label: 'Caution', color: 'red.500', icon: GoStop },
}

export const QuoteAlert = (props: { children?: ReactNode; 'data-alert-type'?: AlertType }) => {
  const type = props['data-alert-type']
  if (!type) return <>{props.children}</>
  const { label, color, icon } = alerts[type]
  return (
    <Box
      as="aside"
      role="note"
      aria-label={label}
      data-alert-type={type}
      className="org-roam-alert"
      borderLeftWidth={4}
      borderLeftColor={color}
      color="black"
      my={4}
      px={4}
      py={2}
    >
      <Flex alignItems="center" fontWeight="semibold" mb={2} className="org-roam-alert-title">
        <Icon as={icon} color={color} mr={2} aria-hidden="true" focusable="false" />
        {label}
      </Flex>
      {props.children}
    </Box>
  )
}
