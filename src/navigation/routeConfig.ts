import type { ComponentType } from 'react';
import type { ParamListBase } from '@react-navigation/native';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';

export type RouteConfig<ParamList extends ParamListBase> = {
  [Name in keyof ParamList]: {
    name: Name;
    component: ComponentType<any>;
    options?: NativeStackNavigationOptions;
  };
}[keyof ParamList];
